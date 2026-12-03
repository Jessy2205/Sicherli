(() => {
  const accountsKey = "sicherli-users-v1";
  const sessionKey = "sicherli-session-v1";
  const demoAccount = {
    username: "anna",
    email: "anna@demo.sicherli.ch",
    password: "Sicherli2026"
  };
  const encoder = new TextEncoder();
  const isLoginPage = document.body.dataset.page === "login";
  const authMessage = document.getElementById("auth-message");
  const loginSubmit = document.getElementById("login-submit");
  const signupSubmit = document.getElementById("signup-submit");

  function normalize(value) {
    return value.trim().toLowerCase();
  }

  function toHex(bytes) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  function fromHex(value) {
    const bytes = new Uint8Array(value.length / 2);
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
    }
    return bytes;
  }

  function createSalt() {
    if (!window.crypto?.subtle) {
      throw new Error("Secure password hashing is unavailable. Open this site over HTTPS.");
    }
    return toHex(window.crypto.getRandomValues(new Uint8Array(16)));
  }

  async function hashPassword(password, salt) {
    if (!window.crypto?.subtle) {
      throw new Error("Secure password hashing is unavailable. Open this site over HTTPS.");
    }
    const saltBytes = fromHex(salt);
    const passwordBytes = encoder.encode(password);
    const input = new Uint8Array(saltBytes.length + passwordBytes.length);
    input.set(saltBytes);
    input.set(passwordBytes, saltBytes.length);
    const digest = await window.crypto.subtle.digest("SHA-256", input);
    return toHex(new Uint8Array(digest));
  }

  function isAccount(value) {
    return value &&
      typeof value.username === "string" &&
      typeof value.email === "string" &&
      typeof value.salt === "string" &&
      /^[0-9a-f]{32}$/i.test(value.salt) &&
      typeof value.hash === "string" &&
      /^[0-9a-f]{64}$/i.test(value.hash);
  }

  function readAccounts() {
    const stored = window.localStorage.getItem(accountsKey);
    if (stored === null) return [];

    let accounts;
    try {
      accounts = JSON.parse(stored);
    } catch {
      throw new Error("Saved account data is invalid. Clear this site's browser data to start again.");
    }
    if (!Array.isArray(accounts) || accounts.some(account => !isAccount(account))) {
      throw new Error("Saved account data is invalid. Clear this site's browser data to start again.");
    }
    return accounts;
  }

  function writeAccounts(accounts) {
    window.localStorage.setItem(accountsKey, JSON.stringify(accounts));
  }

  async function ensureDemoAccount(accounts) {
    const alreadySeeded = accounts.some(account =>
      normalize(account.username) === demoAccount.username &&
      normalize(account.email) === demoAccount.email
    );
    if (alreadySeeded) return accounts;

    const usernameTaken = accounts.some(account =>
      normalize(account.username) === demoAccount.username
    );
    const emailTaken = accounts.some(account =>
      normalize(account.email) === demoAccount.email
    );
    if (usernameTaken || emailTaken) {
      throw new Error("The demo account conflicts with saved account data. Clear this site's browser data to restore it.");
    }

    const salt = createSalt();
    const hash = await hashPassword(demoAccount.password, salt);
    const seededAccounts = [...accounts, {
      username: demoAccount.username,
      email: demoAccount.email,
      salt,
      hash
    }];
    writeAccounts(seededAccounts);
    return seededAccounts;
  }

  function setAuthMessage(message, state = "error") {
    if (!authMessage) return;
    authMessage.textContent = message;
    authMessage.dataset.state = message ? state : "";
  }

  function initialsFor(username) {
    const parts = username.trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length > 1) {
      return parts.slice(0, 2).map(part => Array.from(part)[0]).join("").toUpperCase();
    }
    return Array.from(username.trim())[0]?.toUpperCase() || "?";
  }

  function displayUsername(username) {
    const characters = Array.from(username);
    if (characters.length === 0) return username;
    return characters[0].toUpperCase() + characters.slice(1).join("");
  }

  function displayAccount(account) {
    const username = displayUsername(account.username);
    document.querySelectorAll("[data-auth-username]").forEach(element => {
      element.textContent = username;
    });
    document.querySelectorAll("[data-auth-initials]").forEach(element => {
      element.textContent = initialsFor(account.username);
    });
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    document.querySelectorAll("[data-time-greeting]").forEach(element => {
      element.textContent = greeting;
    });
  }

  function setLoginFormsEnabled(enabled) {
    [loginSubmit, signupSubmit].forEach(button => {
      if (button) button.disabled = !enabled;
    });
  }

  function setSession(account) {
    window.sessionStorage.setItem(sessionKey, account.username);
  }

  function findSessionAccount(accounts) {
    const username = window.sessionStorage.getItem(sessionKey);
    if (!username) return null;
    return accounts.find(account => normalize(account.username) === normalize(username)) || null;
  }

  function showInitializationError(error) {
    console.error("Could not initialize demo authentication:", error);
    if (isLoginPage) {
      setAuthMessage(new URLSearchParams(window.location.search).has("storageError")
        ? "Could not access saved accounts in this browser. Check your browser storage settings and try again."
        : error instanceof Error ? error.message : "Could not load saved accounts.");
      return;
    }
    window.location.replace("login.html?storageError=1");
  }

  document.querySelectorAll("[data-auth-tab]").forEach(tab => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.authTab;
      document.querySelectorAll("[data-auth-tab]").forEach(item => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
      });
      document.getElementById("login-form").hidden = selected !== "login";
      document.getElementById("signup-form").hidden = selected !== "signup";
      setAuthMessage("");
    });
  });

  document.querySelectorAll("[data-logout]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      window.sessionStorage.removeItem(sessionKey);
      window.location.href = "login.html";
    });
  });

  if (loginSubmit && signupSubmit) {
    document.getElementById("login-form").addEventListener("submit", async event => {
      event.preventDefault();
      if (loginSubmit.disabled) return;
      setAuthMessage("");
      loginSubmit.disabled = true;
      try {
        const form = event.currentTarget;
        const identity = form.elements.identity.value.trim();
        const password = form.elements.password.value;
        const accounts = readAccounts();
        const account = accounts.find(item =>
          normalize(item.username) === normalize(identity) ||
          normalize(item.email) === normalize(identity)
        );
        if (!account) throw new Error("No account matches that username or email.");

        const hash = await hashPassword(password, account.salt);
        if (hash !== account.hash) throw new Error("Wrong password.");
        setSession(account);
        window.location.href = "index.html";
      } catch (error) {
        console.error("Could not log in:", error);
        setAuthMessage(error instanceof Error ? error.message : "Could not log in.");
      } finally {
        loginSubmit.disabled = false;
      }
    });

    document.getElementById("signup-form").addEventListener("submit", async event => {
      event.preventDefault();
      if (signupSubmit.disabled) return;
      setAuthMessage("");
      signupSubmit.disabled = true;
      try {
        const form = event.currentTarget;
        const username = form.elements.username.value.trim();
        const email = form.elements.email.value.trim();
        const password = form.elements.password.value;
        const confirmation = form.elements.confirm.value;
        if (!username) throw new Error("Enter a username.");
        if (username.length > 40) throw new Error("Usernames can be at most 40 characters.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
        if (password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (password !== confirmation) throw new Error("Passwords don't match.");

        const accounts = readAccounts();
        if (accounts.some(account => normalize(account.username) === normalize(username))) {
          throw new Error("Username already taken. Choose a different username.");
        }
        if (accounts.some(account => normalize(account.email) === normalize(email))) {
          throw new Error("An account with that email already exists.");
        }

        const salt = createSalt();
        const hash = await hashPassword(password, salt);
        const account = { username, email: email.toLowerCase(), salt, hash };
        writeAccounts([...accounts, account]);
        setSession(account);
        window.location.href = "index.html";
      } catch (error) {
        console.error("Could not create account:", error);
        setAuthMessage(error instanceof Error ? error.message : "Could not create account.");
      } finally {
        signupSubmit.disabled = false;
      }
    });
  }

  async function initialize() {
    try {
      const accounts = await ensureDemoAccount(readAccounts());
      const sessionAccount = findSessionAccount(accounts);
      if (isLoginPage) {
        if (sessionAccount) {
          window.location.replace("index.html");
          return;
        }
        setLoginFormsEnabled(true);
        return;
      }

      if (!sessionAccount) {
        window.sessionStorage.removeItem(sessionKey);
        window.location.replace("login.html");
        return;
      }
      displayAccount(sessionAccount);
      document.body.classList.remove("auth-pending");
    } catch (error) {
      showInitializationError(error);
    }
  }

  void initialize();
})();
