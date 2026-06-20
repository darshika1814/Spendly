# 💰 Personal Expense Tracker

A full-stack web application that helps users track, manage, and analyze their personal finances. Users can securely manage income and expenses, categorize transactions, monitor spending habits, and view financial summaries through an intuitive dashboard.

## 🚀 Live Demo

* **Frontend:** https://spendlyproject.netlify.app/
* **Backend API:** https://spendly-gdr2.onrender.com

---

## 📌 Features

### 🔐 Authentication

* User Registration
* Secure Login
* JWT-based Authentication
* Password Hashing with BCrypt
* Protected API Routes

### 💵 Transaction Management

* Add Income and Expense Transactions
* Edit Existing Transactions
* Delete Transactions
* View Recent Transactions
* Filter Transactions by Category
* Search Transactions

### 📊 Dashboard & Analytics

* Monthly Income Summary
* Monthly Expense Summary
* Current Balance Calculation
* Recent Transactions Overview
* Financial Insights at a Glance
* Monthwise Income vs Expense Analytics
* Category Analysis of Expense

### 🎨 User Interface

* Responsive Design
* Clean and Modern Layout
* Mobile-Friendly Experience
* Interactive Dashboard

---

## 🛠️ Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript (Vanilla JS)

### Backend

* FastAPI
* SQLAlchemy
* Pydantic

### Database

* MySQL

### Authentication

* JWT (JSON Web Tokens)
* Passlib (BCrypt)

### Deployment

* Frontend: Netlify
* Backend: Render
* Database: MySQL

---

## 📁 Project Structure

```text
Personal-Expense-Tracker/
│
├── backend/
│   ├── routes/
│   ├── models.py
│   ├── schemas.py
│   ├── crud.py
│   ├── database.py
│   ├── auth.py
│   ├── main.py
│   ├── utils.py
│   ├── DDl.sql
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── css/
│   ├── js/
│   ├── pages/
│   └── assets/
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/darshika1814/Spendly.git
cd personal-expense-tracker
```

### 2. Create Virtual Environment

```bash
python -m venv venv
```

Activate Virtual Environment:

#### Windows

```bash
venv\Scripts\activate
```

#### Linux / Mac

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder:

```env
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_HOST=your_host
DB_PORT=3306
DB_NAME=your_database

SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

### 5. Run the Application

```bash
uvicorn main:app --reload
```

Backend will be available at:

```text
http://127.0.0.1:8000
```

---


## 🔒 Security Features

* Password Hashing using BCrypt
* JWT Authentication
* Protected Endpoints
* Input Validation using Pydantic
* Secure Database Access through SQLAlchemy ORM

---

## 🌟 Future Enhancements

* Monthly Budget Planning
* Export Transactions to CSV/PDF
* Recurring Transactions
* Multi-Currency Support
* Dark Mode
* Email Notifications

---


## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

Darshika Gupta

If you found this project helpful, consider giving it a ⭐ on GitHub.
