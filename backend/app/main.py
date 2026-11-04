
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.database import create_database_tables


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_database_tables()
    yield


app = FastAPI(
    title="AI Coding Practice API",
    description="Backend API for Python coding practice",
    version="1.0.0",
    lifespan=lifespan,
)


@app.get("/")
def home():
    return {
        "message": "AI Coding Practice API is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
