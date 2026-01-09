from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import User, Trade
from ..schemas import AnalyticsSummary, EquityResponse, EquityPoint, TradeStatus
from ..auth import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])

@router.get("/summary", response_model=AnalyticsSummary)
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    trades = db.query(Trade).filter(Trade.user_id == current_user.id).all()
    
    total_operations = len(trades)
    
    if total_operations == 0:
        return AnalyticsSummary(
            totalPnl=0.0,
            totalOperations=0,
            winRate=0.0,
            executionAccuracy=0.0,
            sessionVolume=0,
            wins=0,
            losses=0,
            breakEven=0
        )
    
    # Calculate stats
    total_pnl = sum(t.pnl or 0 for t in trades)
    wins = sum(1 for t in trades if t.status == TradeStatus.WIN)
    losses = sum(1 for t in trades if t.status == TradeStatus.LOSS)
    break_even = sum(1 for t in trades if t.status == TradeStatus.BE)
    
    # Win rate = wins / total closed trades
    closed_trades = wins + losses + break_even
    win_rate = (wins / closed_trades * 100) if closed_trades > 0 else 0.0
    
    # Execution accuracy (same as win rate for this context)
    execution_accuracy = win_rate
    
    return AnalyticsSummary(
        totalPnl=round(total_pnl, 2),
        totalOperations=total_operations,
        winRate=round(win_rate, 1),
        executionAccuracy=round(execution_accuracy, 1),
        sessionVolume=total_operations,
        wins=wins,
        losses=losses,
        breakEven=break_even
    )

@router.get("/equity", response_model=EquityResponse)
def get_equity_curve(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get trades ordered by date (oldest first for cumulative calculation)
    trades = db.query(Trade).filter(
        Trade.user_id == current_user.id
    ).order_by(Trade.trade_date.asc(), Trade.created_at.asc()).all()
    
    if not trades:
        return EquityResponse(data=[], peakEquity=0.0, maxDrawdown=0.0)
    
    equity_data: List[EquityPoint] = []
    cumulative_equity = 0.0
    peak_equity = 0.0
    max_drawdown = 0.0
    
    for trade in trades:
        trade_pnl = trade.pnl or 0
        cumulative_equity += trade_pnl
        peak_equity = max(peak_equity, cumulative_equity)
        drawdown = cumulative_equity - peak_equity
        max_drawdown = min(max_drawdown, drawdown)
        
        equity_data.append(EquityPoint(
            date=trade.trade_date,
            equity=round(cumulative_equity, 2),
            drawdown=round(drawdown, 2),
            pnl=round(trade_pnl, 2)
        ))
    
    return EquityResponse(
        data=equity_data,
        peakEquity=round(peak_equity, 2),
        maxDrawdown=round(max_drawdown, 2)
    )
