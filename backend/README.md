# TRADEX Backend

FastAPI backend for the TRADEX trading journal application.

## Setup

### 1. Create virtual environment
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure environment
```bash
copy .env.example .env
# Edit .env with your database credentials
```

### 4. Setup PostgreSQL database
```sql
CREATE DATABASE tradex;
```

### 5. Run migrations
```bash
alembic upgrade head
```

### 6. Start server
```bash
uvicorn app.main:app --reload --port 8000
```

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login with email/password
- `POST /api/auth/google` - Login with Google OAuth
- `GET /api/auth/me` - Get current user

### Trades
- `POST /api/trades` - Create trade
- `GET /api/trades` - List trades (with optional filters)
- `GET /api/trades/{id}` - Get single trade
- `PUT /api/trades/{id}` - Update trade
- `DELETE /api/trades/{id}` - Delete trade

### Analytics
- `GET /api/analytics/summary` - Dashboard stats
- `GET /api/analytics/equity` - Equity curve data

## API Documentation
Visit `http://localhost:8000/docs` for Swagger UI.
