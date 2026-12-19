# FlowFinance – Income & Expense Tracker

A responsive browser-based income and expense tracker built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**.

## Features
- Add income and expense transactions with description, amount, category and date.
- Instantly updated total income, total expenses and available balance.
- Edit and delete transactions.
- Search transactions and filter by income/expense.
- Form validation with clear error messages.
- Saves transactions in browser `localStorage`.
- Responsive layout for mobile, tablet and desktop.
- Dark/light mode toggle.
- Export transactions to CSV.

## Project structure
```text
Income_Expense_Tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a browser, or use VS Code Live Server.
3. Add a few transactions to test the summary, search, edit, delete and CSV export.

## Deploy with GitHub Pages
1. Create a public GitHub repository named `Income-Expense-Tracker` (or another name).
2. Upload/push all four files to the repository root. `index.html` must be in the root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for GitHub Pages to publish. Your live URL will be:
   `https://YOUR-GITHUB-USERNAME.github.io/REPOSITORY-NAME/`
7. Open that URL. It should display the live tracker directly.

## AI assistance disclosure
AI assistance was used to help plan the layout, generate an initial implementation, and explain/debug the code. Review and understand the code before submission, and be ready to explain the HTML structure, CSS responsive rules, JavaScript validation, array methods, DOM updates and localStorage in your viva.

## Notes
- This is a front-end-only project. Transactions are stored in the current browser on the current device; they are not synced to an account or database.
- Currency is displayed in Indian Rupees (INR).
