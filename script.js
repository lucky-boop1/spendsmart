const currentUser = localStorage.getItem("currentUser");
if (!currentUser || localStorage.getItem("loggedIn") !== "true") {
  window.location.href = "login.html";
}

const STORAGE_KEY = `transactions_${currentUser}`;
const REMINDER_KEY = `reminders_${currentUser}`;

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let reminders = JSON.parse(localStorage.getItem(REMINDER_KEY)) || [];

const transactionForm = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");
const totalIncomeEl = document.getElementById("total-income");
const totalExpensesEl = document.getElementById("total-expenses");
const savingsEl = document.getElementById("savings");
const monthPicker = document.getElementById("month-picker");
const calendarList = document.getElementById("calendar-list");

const reminderForm = document.getElementById("reminder-form");
const reminderList = document.getElementById("reminderList");
const reminderWarning = document.getElementById("reminderWarning");

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("loggedIn");
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
});

transactionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const description = document.getElementById("description").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const type = document.getElementById("type").value;
  const date = document.getElementById("date").value;

  if (!description || isNaN(amount) || !date) return alert("Please fill all fields correctly.");

  transactions.push({ id: Date.now(), description, amount, type, date });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));

  transactionForm.reset();
  updateUI();
});

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  updateUI();
}

function renderTransactions() {
  transactionList.innerHTML = "";
  transactions.forEach((t) => {
    const li = document.createElement("li");
    li.className = t.type;
    li.innerHTML = `${t.description} - ₹${t.amount.toFixed(2)} (${t.date}) <button class="delete-btn" onclick="deleteTransaction(${t.id})">X</button>`;
    transactionList.appendChild(li);
  });
}

function renderSummary() {
  const income = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);

  totalIncomeEl.textContent = income.toFixed(2);
  totalExpensesEl.textContent = expenses.toFixed(2);
  savingsEl.textContent = (income - expenses).toFixed(2);
}

function renderCalendar() {
  const selectedMonth = monthPicker.value;
  calendarList.innerHTML = "";

  const filtered = selectedMonth
    ? transactions.filter((t) => t.date.startsWith(selectedMonth))
    : transactions;

  filtered.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = `${t.date}: ${t.description} - ₹${t.amount.toFixed(2)} (${t.type})`;
    calendarList.appendChild(li);
  });
}

monthPicker.addEventListener("change", renderCalendar);

let chart;
function renderChart() {
  const income = transactions.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter((t) => t.type === "expense").reduce((sum, t) => sum + t.amount, 0);

  const ctx = document.getElementById("chart").getContext("2d");

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Income", "Expenses"],
      datasets: [{ data: [income, expenses], backgroundColor: ["#36a2eb", "#ff6384"] }],
    },
  });
}

reminderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = document.getElementById("reminderDesc").value.trim();
  const amount = parseFloat(document.getElementById("reminderAmount").value);
  const date = document.getElementById("reminderDate").value;

  if (!desc || isNaN(amount) || !date) return alert("Please fill all fields correctly.");

  reminders.push({ id: Date.now(), desc, amount, date });
  localStorage.setItem(REMINDER_KEY, JSON.stringify(reminders));

  reminderForm.reset();
  updateUI();
});

function deleteReminder(id) {
  reminders = reminders.filter((r) => r.id !== id);
  localStorage.setItem(REMINDER_KEY, JSON.stringify(reminders));
  updateUI();
}

function renderReminders() {
  reminderList.innerHTML = "";

  reminders.forEach((r) => {
    const li = document.createElement("li");
    li.innerHTML = `${r.date}: ${r.desc} - ₹${r.amount.toFixed(2)} <button class="delete-btn" onclick="deleteReminder(${r.id})">X</button>`;
    reminderList.appendChild(li);
  });
}

function checkReminders() {
  const today = new Date().toISOString().split("T")[0];
  const savings = parseFloat(savingsEl.textContent) || 0;

  const warnings = reminders.map((r) => {
    let msg = "";
    if (r.date === today) msg += `⚠ Reminder Due Today: ${r.desc} (₹${r.amount.toFixed(2)})`;
    if (savings < r.amount) msg += ` ⚠ Low Savings: ₹${savings.toFixed(2)} < Reminder ₹${r.amount.toFixed(2)} (${r.desc})`;
    return msg;
  }).filter(Boolean);

  reminderWarning.textContent = warnings.join(" | ");
}

function updateUI() {
  renderTransactions();
  renderSummary();
  renderCalendar();
  renderChart();
  renderReminders();
  checkReminders();
}

updateUI();
