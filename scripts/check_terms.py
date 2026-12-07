#!/usr/bin/env python3
"""Check public provider terms and record new PDF versions."""

from __future__ import annotations

import hashlib
import json
import os
import re
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TERMS_FILE = ROOT / "terms.json"
TERMS_DIR = ROOT / "terms"
USER_AGENT = "SicherliBot (student project)"
TIMEOUT_SECONDS = 30
CHUNK_SIZE = 64 * 1024
SHA256_PATTERN = re.compile(r"^[0-9a-f]{64}$")


class IssueError(RuntimeError):
    """Raised when a requested GitHub issue cannot be opened."""


class DownloadError(RuntimeError):
    """Raised when a source cannot provide a usable HTTPS PDF."""


class IssueReporter:
    def __init__(self) -> None:
        self.token = os.environ.get("GITHUB_TOKEN", "")
        self.repository = os.environ.get("GITHUB_REPOSITORY", "")
        self.open_titles: set[str] | None = None

    def _request(self, method: str, url: str, payload: dict | None = None) -> object:
        if not self.token or not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", self.repository):
            raise IssueError("GITHUB_TOKEN or GITHUB_REPOSITORY is unavailable.")

        headers = {
            "Accept": "application/vnd.github+json",
            "Authorization": f"Bearer {self.token}",
            "User-Agent": USER_AGENT,
            "X-GitHub-Api-Version": "2022-11-28",
        }
        data = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode("utf-8")
        request = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                body = response.read()
        except (urllib.error.URLError, TimeoutError, OSError) as error:
            raise IssueError(f"GitHub API request failed ({type(error).__name__}).") from error
        if not body:
            return None
        try:
            return json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise IssueError("GitHub API returned an invalid response.") from error

    def _load_open_titles(self) -> None:
        url = f"https://api.github.com/repos/{self.repository}/issues?state=open&per_page=100"
        result = self._request("GET", url)
        if not isinstance(result, list):
            raise IssueError("GitHub API returned an unexpected issue list.")
        self.open_titles = {
            issue["title"]
            for issue in result
            if isinstance(issue, dict)
            and isinstance(issue.get("title"), str)
            and "pull_request" not in issue
        }

    def open_issue(self, title: str, body: str) -> None:
        if self.open_titles is None:
            self._load_open_titles()
        if title in self.open_titles:
            print(f"Existing open issue found; not opening a duplicate: {title}")
            return

        url = f"https://api.github.com/repos/{self.repository}/issues"
        self._request("POST", url, {"title": title, "body": body})
        self.open_titles.add(title)
        print(f"Opened issue: {title}")


def load_terms() -> list[dict]:
    try:
        value = json.loads(TERMS_FILE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise RuntimeError(f"Could not read {TERMS_FILE.name}: {error}") from error
    if not isinstance(value, list) or any(not isinstance(entry, dict) for entry in value):
        raise RuntimeError("terms.json must contain a list of document objects.")
    return value


def validate_source_url(value: object) -> str:
    if not isinstance(value, str):
        raise ValueError("source_url must be a URL string.")
    parsed = urllib.parse.urlsplit(value.strip())
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError("source_url must be an HTTPS URL without embedded credentials.")
    return value.strip()


def safe_product(entry: dict) -> str:
    product = entry.get("product")
    if not isinstance(product, str) or not product.strip():
        return "Unknown product"
    return " ".join(product.split())[:180]


def safe_document_id(entry: dict) -> str:
    source_url = entry.get("source_url", "")
    supplied_id = entry.get("id")
    if isinstance(supplied_id, str) and supplied_id.strip():
        base = supplied_id.strip().lower()
    else:
        provider = entry.get("provider", "")
        product = entry.get("product", "")
        base = f"{provider}-{product}".lower()

    slug = re.sub(r"[^a-z0-9]+", "-", base).strip("-")[:64].rstrip("-")
    if not slug:
        slug = "terms"
        supplied_id = None
    if not (isinstance(supplied_id, str) and supplied_id.strip()):
        suffix = hashlib.sha256(str(source_url).encode("utf-8")).hexdigest()[:8]
        slug = f"{slug}-{suffix}"
    return slug


def download_pdf(source_url: str, product: str) -> tuple[Path, str]:
    request = urllib.request.Request(source_url, headers={"User-Agent": USER_AGENT})
    temporary_path: Path | None = None
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            final_url = urllib.parse.urlsplit(response.geturl())
            if final_url.scheme != "https":
                raise ValueError("The source redirected to a non-HTTPS URL.")

            TERMS_DIR.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile(
                mode="wb", prefix=".download-", suffix=".tmp", dir=TERMS_DIR, delete=False
            ) as output:
                temporary_path = Path(output.name)
                digest = hashlib.sha256()
                header = response.read(1024)
                if b"%PDF-" not in header:
                    raise ValueError("The source response is not a PDF.")
                output.write(header)
                digest.update(header)
                while chunk := response.read(CHUNK_SIZE):
                    output.write(chunk)
                    digest.update(chunk)
        print(f"Downloaded terms for {product}.")
        return temporary_path, digest.hexdigest()
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as error:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise DownloadError(describe_download_error(error)) from error


def describe_download_error(error: Exception) -> str:
    if isinstance(error, urllib.error.HTTPError):
        return f"HTTP {error.code}"
    if isinstance(error, urllib.error.URLError):
        return f"network error ({type(error.reason).__name__})"
    if isinstance(error, TimeoutError):
        return "request timed out"
    if isinstance(error, ValueError):
        return str(error)
    return type(error).__name__


def hash_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        while chunk := source.read(CHUNK_SIZE):
            digest.update(chunk)
    return digest.hexdigest()


def choose_pdf_path(document_id: str, checked_date: str, digest: str) -> tuple[Path, str]:
    stem = f"{document_id}-{checked_date}"
    candidate = TERMS_DIR / f"{stem}.pdf"
    suffix = 2
    while candidate.exists():
        if hash_file(candidate) == digest:
            return candidate, f"terms/{candidate.name}"
        candidate = TERMS_DIR / f"{stem}-{suffix}.pdf"
        suffix += 1
    return candidate, f"terms/{candidate.name}"


def issue_body(product: str, source_url: str, details: str) -> str:
    parsed = urllib.parse.urlsplit(source_url)
    safe_url = urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, parsed.path, "", ""))
    return (
        f"Automated terms check for **{product}** needs attention.\n\n"
        f"{details}\n\n"
        f"Source: {safe_url}\n\n"
        "Please verify the provider's official terms and update the library after review."
    )


def write_terms(entries: list[dict]) -> None:
    serialized = json.dumps(entries, ensure_ascii=False, indent=2) + "\n"
    TERMS_FILE.write_text(serialized, encoding="utf-8")


def main() -> None:
    entries = load_terms()
    checked_date = datetime.now(timezone.utc).date().isoformat()
    reporter = IssueReporter()
    issue_errors: list[str] = []

    latest_by_source: dict[str, int] = {}
    for index, entry in enumerate(entries):
        if entry.get("source_url") is None or entry.get("source_url") == "":
            print(f"Skipping source check for {safe_product(entry)}: no source_url is attached.")
            continue
        try:
            source_url = validate_source_url(entry.get("source_url"))
        except ValueError as error:
            product = safe_product(entry)
            print(f"ERROR: {product}: {error}")
            title = f"Source not reachable: {product}"
            try:
                reporter.open_issue(title, issue_body(product, "", str(error)))
            except IssueError as issue_error:
                print(f"ERROR: Could not open issue for {product}: {issue_error}")
                issue_errors.append(str(issue_error))
            continue
        latest_by_source[source_url] = index

    for source_url, index in latest_by_source.items():
        entry = entries[index]
        product = safe_product(entry)
        entry["id"] = safe_document_id(entry)
        stored_hash = entry.get("hash")
        if stored_hash is not None and stored_hash != "":
            if not isinstance(stored_hash, str) or not SHA256_PATTERN.fullmatch(stored_hash.lower()):
                raise RuntimeError(f"{product}: stored hash must be a 64-character SHA-256 hex string.")
            stored_hash = stored_hash.lower()

        temporary_path: Path | None = None
        try:
            temporary_path, downloaded_hash = download_pdf(source_url, product)
            if stored_hash is None or stored_hash == "":
                entry["hash"] = downloaded_hash
                print(f"Stored the initial SHA-256 hash for {product}.")
            elif downloaded_hash != stored_hash:
                document_id = entry["id"]
                destination, relative_pdf = choose_pdf_path(document_id, checked_date, downloaded_hash)
                if not destination.exists():
                    temporary_path.replace(destination)
                else:
                    temporary_path.unlink(missing_ok=True)
                temporary_path = None

                new_version = entry.copy()
                new_version["pdf"] = relative_pdf
                new_version["hash"] = downloaded_hash
                new_version["status"] = "in_review"
                new_version["last_checked"] = checked_date
                entries.append(new_version)
                title = f"New terms for {product} – please review"
                details = (
                    "The downloaded PDF's SHA-256 hash differs from the stored hash.\n\n"
                    f"- Previous SHA-256: `{stored_hash}`\n"
                    f"- New SHA-256: `{downloaded_hash}`\n"
                    f"- New file: `{relative_pdf}`"
                )
                try:
                    reporter.open_issue(title, issue_body(product, source_url, details))
                except IssueError as issue_error:
                    print(f"ERROR: Could not open issue for {product}: {issue_error}")
                    issue_errors.append(str(issue_error))
        except DownloadError as error:
            details = str(error)
            print(f"ERROR: Could not download terms for {product}: {details}")
            title = f"Source not reachable: {product}"
            try:
                reporter.open_issue(title, issue_body(product, source_url, details))
            except IssueError as issue_error:
                print(f"ERROR: Could not open issue for {product}: {issue_error}")
                issue_errors.append(str(issue_error))
        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)

    for entry in entries:
        entry["last_checked"] = checked_date
        entry["id"] = safe_document_id(entry)

    write_terms(entries)
    if issue_errors:
        raise RuntimeError("One or more GitHub issues could not be opened.")
    print(f"Updated last_checked for {len(entries)} term records.")


if __name__ == "__main__":
    main()
