async function loadUser() {

    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {

        const res = await fetch(`${BASE_URL}/me`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });

        let data;
        try {
            data = await res.json();
        } catch {
            data = {};
        }

        if (res.ok) {
            //console.log(data);
            document.getElementById("welcomeUser").innerText = `Hi, ${data.user_name}!`;

        } else {
            localStorage.removeItem("token");
            window.location.href = "login.html";
        }

    } catch (error) {
        console.error(error);
    }
}
loadUser();           //Loading user

async function logout() {                     //handling logout
    localStorage.clear();
    window.location.href = "login.html";
}

async function deleteAccount() {                                                 //Delete Account
    const password = prompt("Enter your password to delete your account");
    if (!password) {
        return;
    }

    const confirmDelete = confirm("Are you sure you want to permanently delete your account?");
    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${BASE_URL}/delete-account`,
            {
                method: "DELETE",
                headers: getHeaders(),
                body: JSON.stringify({password: password})
            }
        );

        let data;
        try {
            data = await response.json();
        } catch {
            data = {};
        }

        if (response.ok) {
            alert(data.message);
            localStorage.removeItem("token");
            window.location.href = "login.html";
        } else {
            alert(data.detail || "Failed to delete account");
        }

    } catch (error) {
        console.error(error);
        alert("Server connection failed");
    }
}

async function loadSummary() {
    try {
        const response = await fetch(`${BASE_URL}/dashboard/summary`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );
        const data = await response.json();
        if(response.ok){
            document.getElementById("totalIncome").innerText = `₹${data.total_income}`;
            document.getElementById("totalExpense").innerText = `₹${data.total_expense}`;
            document.getElementById("balance").innerText = `₹${data.balance}`;
        }

    } catch(error){
        console.error(error);
    }
}
loadSummary();                                 //Loading Summary Cards

let editingTransactionId = null;                //Edit Transaction
let allTransactions = [];
async function editTransaction(id) {
    const transaction = allTransactions.find(t => t.id === id);
    if (!transaction) return;
    editingTransactionId = id;
    document.getElementById("transactionType").value = transaction.type;
    document.getElementById("category").value = transaction.category;
    document.getElementById("title").value = transaction.title;
    document.getElementById("amount").value = transaction.amount;
    document.getElementById("transactionDate").value = transaction.date;
    document.getElementById("description").value = transaction.description || "";
    document.getElementById("submitBtn").innerText = "Update Transaction";

    openTransactionModal();
}

async function deleteTransaction(id) {                            //Delete transaction
    const confirmed = confirm("Are you sure you want to delete this transaction?");
    if (!confirmed) return;

    try {
        const response = await fetch(`${BASE_URL}/transactions/${id}`,
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        const data = await response.json();
        if (response.ok) {
            alert(data.message);
            await loadTransactions();
            await loadSummary();

        } else {
            alert(data.detail || "Delete failed");
        }

    } catch (error) {
        console.error(error);
        alert("Server connection failed");
    }
}

async function loadTransactions() {                              //Recent Transaction table
    try {
        const response = await fetch(`${BASE_URL}/transactions`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );
        const transactions = await response.json();
        allTransactions = transactions;
        allTransactions.sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );
        
        if (!response.ok) {
            throw new Error("Failed to load transactions");
        }

        renderTransactions(allTransactions.slice(0, 10));

    } catch(error) {
        console.error(error);
    }
    loadCategoryChart();
    loadMonthlyChart();
}
loadTransactions();                              //Completing transaction table


async function renderTransactions(transactions) {
    const tableBody = document.getElementById("transactionTableBody");
    tableBody.innerHTML = "";

    transactions.forEach(transaction => {
        tableBody.innerHTML += `
            <tr>
                <td>${transaction.title}</td>
                <td>${transaction.category}</td>
                <td>${transaction.type}</td>
                <td>₹${transaction.amount}</td>
                <td>${transaction.date}</td>
                <td>${transaction.description || "-"}</td>
                <td>
                    <button class="edit-btn" onclick="editTransaction(${transaction.id})">
                        Edit
                    </button>

                    <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}


function openTransactionModal() {
    document.getElementById("transactionModal").style.display = "flex";
}

function closeTransactionModal() {
    editingTransactionId = null;
    document.getElementById("submitBtn").innerText = "Save Transaction";
    document.getElementById("transactionModal").style.display = "none";
    document.getElementById("transactionForm").reset();
}

async function addTransaction(){                                      //Add Transaction
    const btn = document.getElementById("submitBtn");
    const box = document.getElementById("responseBox");
    box.className = "response-box";
    box.innerHTML = "";
    const payload = {
        type: document.getElementById("transactionType").value,
        category: document.getElementById("category").value.trim(),
        title: document.getElementById("title").value.trim(),
        amount: Number(document.getElementById("amount").value),
        date: document.getElementById("transactionDate").value,
        description: document.getElementById("description").value
    };
    for (const [key, value] of Object.entries(payload)) {
        if (key !== "description" && !value) {
            box.className = 'response-box error';
            box.innerHTML = '<strong>❌ Missing Field</strong>';
            return;
        }
    }
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span>Adding...';
    try{
        const url = editingTransactionId
            ? `${BASE_URL}/transactions/${editingTransactionId}`
            : `${BASE_URL}/transactions`;

        const method = editingTransactionId
            ? "PUT"
            : "POST";

        const res = await fetch(url, {
            method,
            headers: getHeaders(),
            body: JSON.stringify(payload)
        });

        let data;
        try {
            data = await res.json();
        } catch {
            data = {};
        }

        console.log(payload);
        console.log(data);

        if(res.ok){
            box.className = 'response-box success';
            box.innerHTML = editingTransactionId
                ? '<strong>✅ Transaction Updated Successfully!</strong>'
                : '<strong>✅ Transaction Added Successfully!</strong>';
            editingTransactionId = null;
            document.getElementById("submitBtn").innerText = "Save Transaction";

            closeTransactionModal();
            await loadTransactions();
            await loadSummary();
        } else{
            let errMsg = '';
            if (data.detail && Array.isArray(data.detail)) {
                errMsg = data.detail.map(e => {
                    const field = e.loc[e.loc.length - 1];
                    return `• <strong>${field}</strong>: ${e.msg}`;
                }).join('<br>');

            } else {
                errMsg = data.detail || 'Something went wrong';
            }
            box.className = 'response-box error';
            box.innerHTML = `<strong>❌ Error</strong><br>${errMsg}`;
        }
    } catch (error) {
        console.log(error);
        box.className = 'response-box error';
        box.innerHTML = '<strong>❌ Server Connection Failed</strong>';
    } finally {
        btn.disabled = false;
        btn.innerHTML = "Save Transaction";
        box.innerHTML = "";
    }
    loadCategoryChart();
}
document
    .getElementById("transactionForm")
    .addEventListener("submit", async (e) => {
        e.preventDefault();
        await addTransaction();
    });


async function searchTransactions() {                                 //Search Transaction
    const searchText =
        document.getElementById("searchInput")
        .value
        .toLowerCase();

    const filtered = allTransactions.filter(t =>
        t.title.toLowerCase().includes(searchText) ||
        t.category.toLowerCase().includes(searchText) ||
        (t.description || "")
            .toLowerCase()
            .includes(searchText)
    );

    renderTransactions(filtered.slice(0, 10));
}
document
    .getElementById("searchInput")
    .addEventListener("input", searchTransactions);


async function filterTransactions() {                         // Filter Transactions
    const type = document.getElementById("typeFilter").value;
    if (type === "ALL") {
        renderTransactions(allTransactions);
        return;
    }
    const filtered = allTransactions.filter(
            t => t.type === type
        );

    renderTransactions(filtered.slice(0, 10));
}
document
    .getElementById("typeFilter")
    .addEventListener("change", filterTransactions);


let categoryChart;                                               //Expense by category chart
async function loadCategoryChart() {                        
    try {
        const response = await fetch(`${BASE_URL}/dashboard/category-summary`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        const data = await response.json();

        const labels = data.map(item => item.category);
        const amounts = data.map(item => parseFloat(item.amount));
        const ctx = document.getElementById("categoryChart");

        if (categoryChart) {
            categoryChart.destroy();
        }

        const total = amounts.reduce((a,b) => a+b, 0);
        const labelsWithPercentages =
            data.map(item => {
                const percentage = ((item.amount / total) * 100).toFixed(1);

                return `${item.category} (${percentage}%)`;
            });

        categoryChart = new Chart(ctx, {
            type: "pie",
            data: {labels: labelsWithPercentages, datasets: [{data: amounts}] }
        });

    } catch(error) {
        console.error(error);
    }
}
loadCategoryChart();


let monthlyChart;                                  //Income vs Expense chart
async function loadMonthlyChart() {

    try {
        const response = await fetch(`${BASE_URL}/dashboard/monthly-summary`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        const data = await response.json();
        const labels = data.map(item => item.month);
        const income = data.map(item => Number(item.income));
        const expense = data.map(item => Number(item.expense));
        const ctx = document.getElementById("monthlyChart");

        if (monthlyChart) {
            monthlyChart.destroy();
        }

        monthlyChart = new Chart(ctx, {
            type: "bar",
            data: {
                labels,
                datasets: [
                    {label: "Income", data: income},
                    {label: "Expense", data: expense}
                ]
            }
        });

    } catch(error) {
        console.error(error);
    }
}
loadMonthlyChart();

let allDateTransactions = [];
async function filterByDate() {
    const fromDate = document.getElementById("fromDate").value;
    const toDate = document.getElementById("toDate").value;

    if (!fromDate || !toDate) {
        alert("Please select both dates");
        return;
    }

    const filtered =
        allTransactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);

            return (
                transactionDate >= new Date(fromDate) &&
                transactionDate <= new Date(toDate)
            );

        });
        allDateTransactions = filtered;
    renderDateTransactions(filtered);

}

async function renderDateTransactions(transactions) {
    const dateTableBody = document.getElementById("dateTransactionTableBody");
    dateTableBody.innerHTML = "";

    transactions.forEach(transaction => {
        dateTableBody.innerHTML += `
            <tr>
                <td>${transaction.title}</td>
                <td>${transaction.category}</td>
                <td>${transaction.type}</td>
                <td>₹${transaction.amount}</td>
                <td>${transaction.date}</td>
                <td>${transaction.description || "-"}</td>
                <td>
                    <button class="edit-btn" onclick="editTransaction(${transaction.id})">
                        Edit
                    </button>

                    <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    });
}

async function searchDateTransactions() {                                 //Search Transaction
    const searchText =
        document.getElementById("searchDateInput")
        .value
        .toLowerCase();

    const filtered = allDateTransactions.filter(t =>
        t.title.toLowerCase().includes(searchText) ||
        t.category.toLowerCase().includes(searchText) ||
        (t.description || "")
            .toLowerCase()
            .includes(searchText)
    );
    renderDateTransactions(filtered);
}
document
    .getElementById("searchDateInput")
    .addEventListener("input", searchDateTransactions);



async function filterDateTransactions() {                         // Filter Transactions
    const type = document.getElementById("typeDateFilter").value;
    if (type === "ALL") {
        renderDateTransactions(allDateTransactions);
        return;
    }
    const filtered = allDateTransactions.filter(
            t => t.type === type
        );
    renderDateTransactions(filtered);
}
document
    .getElementById("typeDateFilter")
    .addEventListener("change", filterDateTransactions);
