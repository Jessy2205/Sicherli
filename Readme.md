# Description
This should be a brief description of your project, what it does, and any important information that users or contributors should know. You can also include installation instructions, usage examples, and links to relevant resources.
## Idea and problem
Sicherli is a B2C app that shows people in Switzerland which risks they pay for twice, and answers "Am I covered?" in seconds across all their insurance policies and payment cards.
### The problem in four points:
•	Switzerland spends a lot on insurance. Residents spend over CHF 1,000 a month per person on insurance on average, including compulsory cover. Only Hong Kong and the USA spend more (SRF, 2023). The Swiss consumer protection foundation calls the Swiss the "best-insured" people in the world and calls overlapping travel or theft cover an unnecessary cost.

•	Double insurance is common and invisible. Typical overlaps include travel and luggage cover in household insurance, in travel insurance and in Gold or Platinum credit cards. Others are breakdown help through car insurance, TCS and travel insurance, and accident cover in both health insurance and the employer's accident insurance (moneyland).

•	Nobody knows what they actually have. Cover is spread over many 40-page terms and conditions, card benefit PDFs and insurer apps. Card benefits usually apply only if the trip was paid with that card, which almost nobody remembers.

•	The opposite also happens. People believe they are covered and aren't, for example because their household insurance sum is too low. So the app should show gaps as well as overlaps.
Open point: we found no reliable Swiss figure for how much money is lost to double insurance. A short survey of 50–100 people would give us our own number for the pitch.

## The product
The app works in three steps: add what you have, see your overlaps and gaps, and ask any "Am I covered?" question.
1. 	Add your cover (2 minutes): pick your cards from a list (e.g. UBS, ZKB, Swisscard, Cembra, Revolut, PostFinance) and upload policy PDFs or photos of household, liability, travel, supplementary health, TCS or Rega cover. The AI reads them and extracts insurer, cover, sums, deductibles and renewal dates.

2.	Coverage map: one screen shows every risk (travel cancellation, luggage, rental car, phone theft, legal protection, breakdown help) and who covers it. Overlaps are marked in orange with the yearly premium you could save. Gaps are marked in red.
3.	"Am I covered?" chat: ask in plain language, for example "I'm renting a car in Italy. Do I need the extra insurance at the counter?" The answer gives yes, no or partly, the deductible, the conditions ("only if you paid with the card") and the exact clause it relied on.

4.	Act: a cancellation letter for the duplicate policy, pre-filled, with a reminder before the cancellation deadline. Before a trip, a short checklist shows which card to pay with.
How the AI works: the terms and conditions of the main Swiss cards and policies are stored in a database. The AI searches the right clauses first and then answers from them. This is called retrieval-augmented generation (RAG), and it is what lets us show the source for every answer.
Prototype for the pitch: a web app with 10–15 real terms documents (5 credit cards, 5 household insurers, 3 travel insurers), the coverage map and the chat. The cancellation letter can be a clickable mock-up.

## Run the prototype

Open `login.html` in the project root using VS Code Live Preview or Live Server. Keep the HTML pages, `auth.js`, `coverage.js`, `terms.js`, `library.js`, `terms.json` and `pages.css` together in the project root. Use the demo account `anna` / `Sicherli2026`, or create another account. Accounts and confirmed policy details are stored only in this browser; this demo login is not production authentication. The dashboard and coverage maps combine the demo policies with the details saved by the logged-in user. The Terms library reads document records from `terms.json` and optional PDFs from the `terms/` folder. Each record needs `provider`, `product`, `type` (Credit card, Travel, Household, Liability or Health), `edition`, `last_checked` and `status`; `pdf` and `source_url` are optional, `hash` is populated by the terms checker, and optional `covers` risk keys link a document to specific coverage-map rows. The six seeded records are illustrative demo data without provider PDFs or official links; records without a source URL are skipped by the scheduled checker. The scheduled GitHub Actions workflow checks supplied HTTPS sources every Monday at 06:00 UTC and can also be started manually. It records a SHA-256 `hash` and `id` for each source entry, keeps prior PDF files when a new version is found, and marks the new record `in_review` until reviewed. The workflow needs `contents: write` and `issues: write` permissions to commit updates and open review issues. The guided Pick and Snap flow on `onboarding.html` is a static demo: it uses a sample policy page and does not access the camera or upload documents. The sidebar links open separate pages, including a sample claim-preparation flow on `claims.html`; no claim is submitted. The policy page can read selectable PDF text in your browser and suggest details for you to review; it does not upload or save the PDF, and it does not use AI. The PDF.js reader is loaded from a CDN, but the document itself stays in the browser. Sample answers and coverage are illustrative, not insurance advice.
