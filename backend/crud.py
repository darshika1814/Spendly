from sqlalchemy.orm import Session
from sqlalchemy import func
from models import User, Transaction
from utils import hash_password
from schemas import TransactionCreate, TransactionUpdate, TransactionType
from sqlalchemy import func, extract
from datetime import date


def create_user(db: Session, user):
    hashed_pwd = hash_password(user.password)
    db_user = User(
        user_name=user.user_name,
        email=user.email,
        password=hashed_pwd
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def get_user_by_email(db: Session, email: str):
    return (
        db.query(User)
        .filter(User.email == email)
        .first()
    )


def get_user_by_username(db: Session, username: str):
    return (
        db.query(User)
        .filter(User.user_name == username)
        .first()
    )


def delete_user( db: Session, user: User ):
    db.delete(user)
    db.commit()


def create_transaction(db: Session, transaction: TransactionCreate, user_id: int):
    db_transaction = Transaction(
        user_id=user_id,
        type=transaction.type,
        category=transaction.category,
        title=transaction.title,
        amount=transaction.amount,
        date=transaction.date,
        description=transaction.description
    )
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction


def get_transaction_by_id(db: Session, transaction_id: int):
    return (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id)
        .first()
    )


def get_transactions(db: Session, user_id: int):
    return (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(Transaction.date.desc())
        .all()
    )


def update_transaction(db: Session, transaction: TransactionUpdate, db_transaction: Transaction):
    db_transaction.type = transaction.type
    db_transaction.category = transaction.category
    db_transaction.title = transaction.title
    db_transaction.amount = transaction.amount
    db_transaction.date = transaction.date
    db_transaction.description = transaction.description 
    db.commit()
    db.refresh(db_transaction)
    return (db_transaction)


def delete_transaction(db: Session, db_transaction: Transaction):
    db.delete(db_transaction)
    db.commit()


def get_dashboard_summary(db: Session, user_id: int):
    today=date.today()
    total_income = (
        db.query(func.sum(Transaction.amount))
        .filter(
            Transaction.user_id == user_id, 
            Transaction.type == TransactionType.INCOME.value,
            extract("year", Transaction.date) == today.year,
            extract("month", Transaction.date) == today.month
        )
        .scalar()
    ) or 0       #or 0 handles cases where user has no transactions.

    total_expense = (
        db.query(func.sum(Transaction.amount))
        .filter(
            Transaction.user_id == user_id, 
            Transaction.type == TransactionType.EXPENSE.value,
            extract("year", Transaction.date) == today.year,
            extract("month", Transaction.date) == today.month
        )
        .scalar()
    ) or 0

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "balance": total_income - total_expense
    }


def get_category_summary(db: Session, user_id: int):
    today = date.today()
    return (
        db.query(
            Transaction.category,
            func.sum(Transaction.amount).label("amount")
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == TransactionType.EXPENSE.value,
            extract("year", Transaction.date) == today.year,
            extract("month", Transaction.date) == today.month
        )
        .group_by(Transaction.category)
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )


def get_monthly_summary(db: Session, user_id: int):
    transactions = (
        db.query(
            func.date_format(Transaction.date, "%Y-%m").label("month"),
            Transaction.type,
            func.sum(Transaction.amount).label("total")
        )
        .filter(Transaction.user_id == user_id)
        .group_by(func.date_format(Transaction.date, "%Y-%m"), Transaction.type)
        .order_by(func.date_format(Transaction.date, "%Y-%m"))
        .all()
    )

    monthly_data = {}

    for row in transactions:
        month = row.month

        if month not in monthly_data:
            monthly_data[month] = {
                "month": month,
                "income": 0,
                "expense": 0
            }

        if row.type == TransactionType.INCOME.value:
            monthly_data[month]["income"] = row.total
        else:
            monthly_data[month]["expense"] = row.total

    return list(monthly_data.values())