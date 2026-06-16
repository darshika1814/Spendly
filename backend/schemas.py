from datetime import datetime, date
from pydantic import BaseModel, EmailStr, Field, field_validator
from decimal import Decimal
from enum import Enum
import re


class AccountCreate(BaseModel):
    user_name: str = Field(..., min_length=2, max_length=20)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=20)

    @field_validator("user_name")
    @classmethod
    def validate_username(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Username cannot be empty")
        if not re.match(r"^[a-zA-Z0-9_ ]+$", v):
            raise ValueError("Username can contain only letters, numbers, underscores, and space")
        return v

    @field_validator("password")
    @classmethod
    def must_be_valid(cls, v: str) -> str:
        if " " in v:
            raise ValueError("Password must not contain spaces")
        if not re.search(r"[A-Z]", v):
            raise ValueError("Password must contain at least one uppercase letter")

        if not re.search(r"[a-z]", v):
            raise ValueError("Password must contain at least one lowercase letter")

        if not re.search(r"\d", v):
            raise ValueError("Password must contain at least one numeric digit")

        if not re.search(r"[^\w\s]", v):
            raise ValueError("Password must contain at least one special character")
        return v


class AccountResponse(BaseModel):
    id: int
    user_name: str
    email: EmailStr
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class DeleteAccountRequest(BaseModel):
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class TransactionType(str, Enum):
    INCOME = "INCOME"
    EXPENSE = "EXPENSE"


class TransactionCreate(BaseModel):
    type: TransactionType
    category: str = Field(..., min_length=2, max_length=50)
    title: str = Field(..., min_length=2, max_length=50)
    amount: Decimal = Field(gt=0)
    date: date
    description: str | None = Field(default=None, max_length=500)


class TransactionResponse(BaseModel):
    id: int
    user_id: int
    type: TransactionType
    category: str
    title: str
    amount: Decimal
    date: date
    description: str | None
    created_at: datetime
    class Config:
        from_attributes = True


class TransactionUpdate(BaseModel):
    type: TransactionType
    category: str = Field(..., min_length=2, max_length=50)
    title: str = Field(..., min_length=2, max_length=50)
    amount: Decimal = Field(gt=0)
    date: date
    description: str | None = Field(default=None, max_length=500)


class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)


class CategoryResponse(BaseModel):
    id: int
    user_id: int
    name: str

    class Config:
        from_attributes = True


class CategorySummary(BaseModel):
    category: str
    amount: Decimal


class DashboardSummary(BaseModel):
    total_income: Decimal
    total_expense: Decimal
    balance: Decimal


class MonthlySummary(BaseModel):
    month: str
    income: Decimal
    expense: Decimal