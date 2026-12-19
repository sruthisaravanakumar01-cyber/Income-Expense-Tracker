const STORAGE_KEY = "flowFinanceTransactions";
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let editingId = null;

const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const list = document.getElementById("transactionList");
const errorMessage = document.getElementById("formError");

const today = new Date();
dateInput.value = today.toISOString().slice(0, 10);
document.getElementById("todayLabel").textContent = today.toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});

const money = value => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 2
}).format(value);

const saveTransactions = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
};

function updateSummary() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("totalIncome").textContent = money(income);
  document.getElementById("totalExpense").textContent = money(expenses);
  document.getElementById("balance").textContent = money(income - expenses);
}

function renderTransactions() {
  const searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
  const selectedType = document.getElementById("filterType").value;

  const filtered = transactions.filter(item => {
    const matchesSearch = `${item.description} ${item.category}`.toLowerCase().includes(searchTerm);
    const matchesType = selectedType === "all" || item.type === selectedType;
    return matchesSearch && matchesType;
  }).sort((a, b) => b.date.localeCompare(a.date));

  document.getElementById("transactionCount").textContent =
    `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;

  if (filtered.length === 0) {
    list.innerHTML = transactions.length === 0
      ? `<div class="empty-state"><div class="empty-icon">↗</div><h3>No transactions yet</h3><p>Add your first income or expense to get started.</p></div>`
      : `<div class="empty-state"><div class="empty-icon">⌕</div><h3>No matching transactions</h3><p>Try another search or filter.</p></div>`;
    return;
  }

  list.innerHTML = filtered.map(item => `
    <article class="transaction-item">
      <span class="transaction-symbol ${item.type}">${item.type === "income" ? "↙" : "↗"}</span>
      <div class="transaction-info">
        <strong>${escapeHTML(item.description)}</strong>
        <small>${escapeHTML(item.category)} · ${formatDate(item.date)}</small>
      </div>
      <span class="transaction-amount ${item.type}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</span>
      <div class="item-actions">
        <button type="button" aria-label="Edit ${escapeHTML(item.description)}" onclick="editTransaction('${item.id}')">✎</button>
        <button type="button" aria-label="Delete ${escapeHTML(item.description)}" onclick="deleteTransaction('${item.id}')">×</button>
      </div>
    </article>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

function refreshApp() {
  saveTransactions();
  updateSummary();
  renderTransactions();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description || !date || !categoryInput.value || !typeInput.value) {
    errorMessage.textContent = "Please fill in all fields.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errorMessage.textContent = "Enter an amount greater than zero.";
    amountInput.focus();
    return;
  }

  const transaction = {
    id: editingId || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    description, amount, type: typeInput.value, category: categoryInput.value, date
  };

  if (editingId) {
    transactions = transactions.map(item => item.id === editingId ? transaction : item);
  } else {
    transactions.push(transaction);
  }

  resetForm();
  refreshApp();
});

function editTransaction(id) {
  const item = transactions.find(transaction => transaction.id === id);
  if (!item) return;
  editingId = id;
  descriptionInput.value = item.description;
  amountInput.value = item.amount;
  typeInput.value = item.type;
  categoryInput.value = item.category;
  dateInput.value = item.date;
  document.getElementById("formHeading").textContent = "Edit transaction";
  document.getElementById("submitBtn").textContent = "Save changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  errorMessage.textContent = "";
  descriptionInput.focus();
}

function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;
  transactions = transactions.filter(item => item.id !== id);
  if (editingId === id) resetForm();
  refreshApp();
}

function resetForm() {
  form.reset();
  dateInput.value = today.toISOString().slice(0, 10);
  editingId = null;
  document.getElementById("formHeading").textContent = "Add transaction";
  document.getElementById("submitBtn").textContent = "＋ Add transaction";
  document.getElementById("cancelEdit").classList.add("hidden");
  errorMessage.textContent = "";
}

document.getElementById("cancelEdit").addEventListener("click", resetForm);
document.getElementById("searchInput").addEventListener("input", renderTransactions);
document.getElementById("filterType").addEventListener("change", renderTransactions);

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeToggle").textContent = isDark ? "☀" : "☾";
  localStorage.setItem("flowFinanceTheme", isDark ? "dark" : "light");
});

if (localStorage.getItem("flowFinanceTheme") === "dark") {
  document.body.classList.add("dark");
  document.getElementById("themeToggle").textContent = "☀";
}

document.getElementById("exportBtn").addEventListener("click", () => {
  if (transactions.length === 0) {
    alert("There are no transactions to export yet.");
    return;
  }
  const headings = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map(item => [
    item.description, item.amount.toFixed(2), item.type, item.category, item.date
  ]);
  const csv = [headings, ...rows].map(row =>
    row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "flowfinance-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
});

updateSummary();
renderTransactions();
