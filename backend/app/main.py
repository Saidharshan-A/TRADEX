from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base
from .routers import auth, trades, analytics

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TRADEX API",
    description="Backend API for TRADEX Trading Journal",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://127.0.0.1:5173", "http://127.0.0.1:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(trades.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"message": "TRADEX API", "status": "online"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
