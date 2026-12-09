
// GET HTML ELEMENTS

const transactionForm = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");


// LOAD TRANSACTIONS FROM LOCAL STORAGE

let transactions = [];

try {
    const savedTransactions = JSON.parse(
        localStorage.getItem("transactions")
    );

    if (Array.isArray(savedTransactions)) {
        transactions = savedTransactions.filter(item =>
            item &&
            typeof item.id === "string" &&
            typeof item.description === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type) &&
            typeof item.category === "string" &&
            typeof item.date === "string"
        );
    }
} catch (error) {
    console.error("Could not load saved transactions:", error);
}


// SET TODAY'S DATE

dateInput.value = new Date().toLocaleDateString("en-CA");


// SAVE DATA

const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};


// FORMAT CURRENCY

const formatCurrency = amount => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};


// ADD TRANSACTION

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // VALIDATION

    if (!description || !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
        return;
    }

    if (description.length > 60) {
        errorMessage.textContent = "Description is too long.";
        return;
    }

    if (!["income", "expense"].includes(type)) {
        errorMessage.textContent = "Please select a valid type.";
        return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        errorMessage.textContent = "Please select a valid date.";
        return;
    }

    const parsedDate = new Date(date + "T00:00:00");

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        errorMessage.textContent = "Please select a valid date.";
        return;
    }

    // CREATE TRANSACTION OBJECT

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    // ADD TO ARRAY

    transactions.push(transaction);

    // SAVE DATA

    saveTransactions();

    // UPDATE DISPLAY

    updateApp();

    // RESET FORM

    transactionForm.reset();

    dateInput.value = new Date().toLocaleDateString("en-CA");

    errorMessage.textContent = "";

});


// DISPLAY TRANSACTIONS

function displayTransactions() {

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedType = filterType.value;

    const filteredTransactions = transactions.filter(transaction => {

        const matchesSearch =
            transaction.description.toLowerCase().includes(searchValue) ||
            transaction.category.toLowerCase().includes(searchValue);

        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        return matchesSearch && matchesType;

    });

    // EMPTY STATE

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <div class="empty-state">
                <h3>📭 No Transactions Found</h3>
                <p>Add a transaction or change your search.</p>
            </div>
        `;

        return;
    }

    // DISPLAY EACH TRANSACTION

    transactionList.innerHTML = filteredTransactions
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(transaction => {

            const isIncome = transaction.type === "income";

            const sign = isIncome ? "+" : "-";

            const cssClass = isIncome ? "income" : "expense";

            const amountClass = isIncome ? "income-text" : "expense-text";

            return `
                <article class="transaction-item ${cssClass}">

                    <div class="transaction-info">

                        <h3>${escapeHTML(transaction.description)}</h3>

                        <p>
                            ${escapeHTML(transaction.category)}
                            •
                            ${escapeHTML(transaction.date)}
                        </p>

                    </div>

                    <div class="transaction-right">

                        <span class="transaction-amount ${amountClass}">
                            ${sign}${formatCurrency(transaction.amount)}
                        </span>

                        <button
                            class="delete-btn"
                            type="button"
                            data-id="${escapeHTML(transaction.id)}"
                            aria-label="Delete ${escapeHTML(transaction.description)}"
                        >
                            Delete
                        </button>

                    </div>

                </article>
            `;

        }).join("");

}


// PREVENT HTML INJECTION

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// CALCULATE SUMMARY

function updateSummary() {

    const income = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const currentBalance = income - expenses;

    totalIncome.textContent = formatCurrency(income);

    totalExpense.textContent = formatCurrency(expenses);

    balance.textContent = formatCurrency(currentBalance);

}


// DELETE TRANSACTION

transactionList.addEventListener("click", function(event) {

    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton) return;

    const transactionId = deleteButton.dataset.id;

    transactions = transactions.filter(
        transaction => transaction.id !== transactionId
    );

    saveTransactions();

    updateApp();

});


// SEARCH TRANSACTIONS

searchInput.addEventListener("input", displayTransactions);


// FILTER TRANSACTIONS

filterType.addEventListener("change", displayTransactions);


// UPDATE EVERYTHING

function updateApp() {

    updateSummary();

    displayTransactions();

}


// DARK MODE

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

function updateThemeButton() {

    themeToggle.textContent = document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

}

updateThemeButton();

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const currentTheme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("theme", currentTheme);

    updateThemeButton();

});


// EXPORT CSV

exportBtn.addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(transaction => [
        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date
    ]);

    // ESCAPE CSV VALUES

    const csvValue = value =>
        `"${String(value).replace(/"/g, '""')}"`;

    const csvContent = [
        headers,
        ...rows
    ]
    .map(row => row.map(csvValue).join(","))
    .join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "moneytrack-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);

});


// INITIAL DISPLAY

updateApp();
