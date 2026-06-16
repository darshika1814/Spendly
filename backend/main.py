from fastapi import FastAPI
from database import engine
from models import Base
from fastapi.middleware.cors import CORSMiddleware
from routes.auth_route import auth_router
from routes.transactions import transaction_router
from routes.dashboard import dashboard_router

Base.metadata.create_all(bind=engine)
app = FastAPI(title="Expense Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router, tags=["Authentication"])
app.include_router(transaction_router, tags=["Transactions"])
app.include_router(dashboard_router, tags=["Dashboard"])


@app.get("/")
def home():
    return {
        "message": "Expense Tracker API Running"
    }