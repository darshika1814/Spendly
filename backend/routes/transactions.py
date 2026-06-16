from fastapi import (APIRouter, Depends, HTTPException)
from sqlalchemy.orm import Session
from database import get_db
from schemas import (TransactionCreate, TransactionUpdate, TransactionResponse)
from crud import ( create_transaction, get_transaction_by_id, update_transaction, delete_transaction, get_transactions)
from models import User, Transaction
from auth import get_current_user
from typing import List

transaction_router = APIRouter()

@transaction_router.post("/transactions", response_model=TransactionResponse)
def add_transaction(transaction: TransactionCreate, db : Session = Depends(get_db), current_user:  User = Depends(get_current_user)):
    return create_transaction(
        db=db,
        transaction=transaction,
        user_id=current_user.id
    )


@transaction_router.get("/transactions", response_model=list[TransactionResponse])
def get_all_transactions( db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_transactions(
        db=db,
        user_id=current_user.id
    )


@transaction_router.get("/transactions/{transaction_id}", response_model=TransactionResponse)
def get_single_transaction(transaction_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    transaction = get_transaction_by_id(
        db=db,
        transaction_id=transaction_id
    )
    if transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )
    if transaction.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )
    return transaction


@transaction_router.put("/transactions/{transaction_id}", response_model=TransactionResponse)
def update_single_transaction(
    transaction_id: int,
    transaction: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    
    db_transaction = get_transaction_by_id(db=db, transaction_id=transaction_id)
    if db_transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )
    if db_transaction.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )
    return update_transaction(
        db=db,
        db_transaction=db_transaction,
        transaction=transaction
    )


@transaction_router.delete("/transactions/{transaction_id}")
def delete_single_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    
    db_transaction = get_transaction_by_id(db=db, transaction_id=transaction_id)
    if db_transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )
    if db_transaction.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )
    delete_transaction( db=db, db_transaction=db_transaction)
    return {
        "message": "Transaction deleted successfully"
    }



@transaction_router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return current_user