from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID
from enum import Enum

# Enums
class TradeSide(str, Enum):
    LONG = "LONG"
    SHORT = "SHORT"

class TradeStatus(str, Enum):
    WIN = "WIN"
    LOSS = "LOSS"
    BE = "BE"

# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class GoogleAuth(BaseModel):
    id_token: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: UUID
    email: str
    name: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Trade Schemas - using frontend field names
class TradeCreate(BaseModel):
    symbol: str
    side: TradeSide
    entryPrice: float = Field(..., gt=0)
    exitPrice: Optional[float] = None
    quantity: float = Field(..., gt=0)
    stopLoss: Optional[float] = None
    targetProfit: Optional[float] = None
    lotSize: Optional[float] = None
    notes: Optional[str] = None
    imageUrl: Optional[str] = None
    date: Optional[date] = None

class TradeUpdate(BaseModel):
    symbol: Optional[str] = None
    side: Optional[TradeSide] = None
    entryPrice: Optional[float] = Field(None, gt=0)
    exitPrice: Optional[float] = None
    quantity: Optional[float] = Field(None, gt=0)
    stopLoss: Optional[float] = None
    targetProfit: Optional[float] = None
    lotSize: Optional[float] = None
    notes: Optional[str] = None
    imageUrl: Optional[str] = None
    date: Optional[date] = None

class TradeResponse(BaseModel):
    id: UUID
    symbol: str
    side: TradeSide
    entryPrice: float
    exitPrice: Optional[float]
    quantity: float
    stopLoss: Optional[float]
    targetProfit: Optional[float]
    lotSize: Optional[float]
    pnl: Optional[float]
    status: Optional[TradeStatus]
    notes: Optional[str]
    imageUrl: Optional[str]
    date: date
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
    
    @classmethod
    def from_orm_model(cls, trade):
        return cls(
            id=trade.id,
            symbol=trade.asset_symbol,
            side=trade.side,
            entryPrice=trade.entry_price,
            exitPrice=trade.exit_price,
            quantity=trade.units,
            stopLoss=trade.stop_loss,
            targetProfit=trade.take_profit,
            lotSize=trade.lot_size,
            pnl=trade.pnl,
            status=trade.status,
            notes=trade.commentary,
            imageUrl=trade.screenshot_url,
            date=trade.trade_date,
            created_at=trade.created_at,
            updated_at=trade.updated_at
        )

# Analytics Schemas
class AnalyticsSummary(BaseModel):
    totalPnl: float
    totalOperations: int
    winRate: float
    executionAccuracy: float
    sessionVolume: int
    wins: int
    losses: int
    breakEven: int

class EquityPoint(BaseModel):
    date: date
    equity: float
    drawdown: float
    pnl: float

class EquityResponse(BaseModel):
    data: List[EquityPoint]
    peakEquity: float
    maxDrawdown: float
