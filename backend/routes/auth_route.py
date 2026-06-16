from fastapi import (APIRouter, Depends, HTTPException )
from sqlalchemy.orm import Session
from database import get_db
from schemas import ( AccountCreate, LoginRequest, TokenResponse, AccountResponse, DeleteAccountRequest)
from crud import ( create_user, get_user_by_email , delete_user, get_user_by_username)
from utils import verify_password
from auth import create_access_token, get_current_user
from models import User

auth_router = APIRouter()


@auth_router.post("/register", response_model=AccountResponse)
def register_user( user: AccountCreate, db: Session = Depends(get_db) ):
    existing_user = get_user_by_email( db, user.email )
    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )
    
    existing_username = get_user_by_username(db, user.user_name)
    if existing_username:
        raise HTTPException(
            status_code=409,
            detail="Username already taken"
        )

    new_user = create_user(db, user)
    return new_user


@auth_router.post("/login", response_model=TokenResponse)
def login_user(user: LoginRequest, db: Session = Depends(get_db) ):
    db_user = get_user_by_email( db, user.email )
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    is_valid = verify_password( user.password, db_user.password )
    if not is_valid:
        raise HTTPException(status_code=401, detail="Invalid password")
    
    token = create_access_token({ "sub": db_user.email})

    return TokenResponse(access_token=token, token_type="bearer")


@auth_router.delete("/delete-account")
def delete_account(
    request: DeleteAccountRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_user = get_user_by_email(db, current_user.email)
    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    
    is_valid = verify_password(request.password, db_user.password)
    if not is_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    delete_user(db, db_user)
    return {
        "message": "Account deleted successfully"
    }

