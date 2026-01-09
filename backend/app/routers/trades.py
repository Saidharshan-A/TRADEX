from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from datetime import date

from ..database import get_db
from ..models import User, Trade
from ..schemas import TradeCreate, TradeUpdate, TradeResponse, TradeSide, TradeStatus
from ..auth import get_current_user

router = APIRouter(prefix="/api/trades", tags=["Trades"])

def calculate_pnl(side: str, entry_price: float, exit_price: Optional[float], units: float) -> Optional[float]:
    if exit_price is None:
        return None
    if side == "LONG":
        return (exit_price - entry_price) * units
    else:  # SHORT
        return (entry_price - exit_price) * units

def determine_status(pnl: Optional[float]) -> Optional[str]:
    if pnl is None:
        return None
    if pnl > 0:
        return TradeStatus.WIN
    elif pnl < 0:
        return TradeStatus.LOSS
    return TradeStatus.BE

@router.post("", response_model=TradeResponse, status_code=status.HTTP_201_CREATED)
def create_trade(
    trade_data: TradeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Calculate PnL
    pnl = calculate_pnl(
        trade_data.side.value,
        trade_data.entryPrice,
        trade_data.exitPrice,
        trade_data.quantity
    )
    trade_status = determine_status(pnl)
    
    trade = Trade(
        user_id=current_user.id,
        asset_symbol=trade_data.symbol,
        side=trade_data.side.value,
        entry_price=trade_data.entryPrice,
        exit_price=trade_data.exitPrice,
        units=trade_data.quantity,
        stop_loss=trade_data.stopLoss,
        take_profit=trade_data.targetProfit,
        lot_size=trade_data.lotSize,
        pnl=pnl,
        status=trade_status,
        commentary=trade_data.notes,
        screenshot_url=trade_data.imageUrl,
        trade_date=trade_data.date or date.today()
    )
    
    db.add(trade)
    db.commit()
    db.refresh(trade)
    
    return TradeResponse.from_orm_model(trade)

@router.get("", response_model=List[TradeResponse])
def get_trades(
    symbol: Optional[str] = Query(None, description="Filter by asset symbol"),
    side: Optional[TradeSide] = Query(None, description="Filter by trade side"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Trade).filter(Trade.user_id == current_user.id)
    
    if symbol:
        query = query.filter(Trade.asset_symbol.ilike(f"%{symbol}%"))
    if side:
        query = query.filter(Trade.side == side.value)
    
    trades = query.order_by(Trade.trade_date.desc(), Trade.created_at.desc()).all()
    return [TradeResponse.from_orm_model(t) for t in trades]

@router.get("/{trade_id}", response_model=TradeResponse)
def get_trade(
    trade_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trade = db.query(Trade).filter(
        Trade.id == trade_id,
        Trade.user_id == current_user.id
    ).first()
    
    if not trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trade not found"
        )
    
    return TradeResponse.from_orm_model(trade)

@router.put("/{trade_id}", response_model=TradeResponse)
def update_trade(
    trade_id: UUID,
    trade_data: TradeUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trade = db.query(Trade).filter(
        Trade.id == trade_id,
        Trade.user_id == current_user.id
    ).first()
    
    if not trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trade not found"
        )
    
    # Update fields
    update_data = trade_data.model_dump(exclude_unset=True)
    field_mapping = {
        'symbol': 'asset_symbol',
        'entryPrice': 'entry_price',
        'exitPrice': 'exit_price',
        'quantity': 'units',
        'stopLoss': 'stop_loss',
        'targetProfit': 'take_profit',
        'lotSize': 'lot_size',
        'notes': 'commentary',
        'imageUrl': 'screenshot_url',
        'date': 'trade_date'
    }
    
    for key, value in update_data.items():
        db_field = field_mapping.get(key, key)
        if key == 'side' and value:
            setattr(trade, db_field, value.value)
        else:
            setattr(trade, db_field, value)
    
    # Recalculate PnL
    trade.pnl = calculate_pnl(trade.side, trade.entry_price, trade.exit_price, trade.units)
    trade.status = determine_status(trade.pnl)
    
    db.commit()
    db.refresh(trade)
    
    return TradeResponse.from_orm_model(trade)

@router.delete("/{trade_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trade(
    trade_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trade = db.query(Trade).filter(
        Trade.id == trade_id,
        Trade.user_id == current_user.id
    ).first()
    
    if not trade:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Trade not found"
        )
    
    db.delete(trade)
    db.commit()
    return None
