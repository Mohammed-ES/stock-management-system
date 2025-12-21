# 🐳 Docker Deployment Guide

Complete guide to deploy the Stock Management System backend using Docker.

---

## 📋 Prerequisites

- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)
- At least 2GB free disk space

---

## 🚀 Quick Start

### 1. Build and Start Services

```bash
# Navigate to backend directory
cd backend

# Build and start all services (backend + PostgreSQL)
docker-compose up -d

# View logs
docker-compose logs -f backend
```

### 2. Verify Deployment

```bash
# Check running containers
docker-compose ps

# Test API health
curl http://localhost:8000/health

# Access Swagger documentation
# Open: http://localhost:8000/api/docs
```

### 3. Initialize Database

The database migrations run automatically on startup. To manually run them:

```bash
# Access backend container
docker-compose exec backend sh

# Run migrations
alembic upgrade head

# Seed initial data (optional)
python seed_data.py

# Exit container
exit
```

---

## 🔧 Docker Commands Reference

### Service Management

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Stop and remove all volumes (CAUTION: deletes database)
docker-compose down -v
```

### Logs and Debugging

```bash
# View all logs
docker-compose logs

# Follow backend logs
docker-compose logs -f backend

# Follow database logs
docker-compose logs -f db

# View last 100 lines
docker-compose logs --tail=100 backend
```

### Container Access

```bash
# Execute commands in backend container
docker-compose exec backend sh

# Execute commands in database container
docker-compose exec db psql -U stockuser -d stock_management

# Run Python commands
docker-compose exec backend python -c "print('Hello from Docker')"
```

### Database Operations

```bash
# Create database backup
docker-compose exec db pg_dump -U stockuser stock_management > backup.sql

# Restore database backup
docker-compose exec -T db psql -U stockuser stock_management < backup.sql

# Access PostgreSQL CLI
docker-compose exec db psql -U stockuser -d stock_management

# Check database tables
docker-compose exec db psql -U stockuser -d stock_management -c "\dt"
```

---

## 🔐 Environment Variables

The following environment variables are configured in `docker-compose.yml`:

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `SECRET_KEY` | Generated | JWT signing key (from .env) |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` | Token expiration time |
| `ALLOWED_ORIGINS` | `http://localhost:3000,...` | CORS allowed origins |
| `APP_NAME` | `Stock Management API` | Application name |
| `DEBUG` | `False` | Debug mode (False in Docker) |

### Override Environment Variables

Create a `.env` file in the backend directory:

```bash
SECRET_KEY=your-custom-secret-key
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

Then restart services:
```bash
docker-compose down
docker-compose up -d
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (Next.js)              │
│       http://localhost:3000             │
└────────────────┬────────────────────────┘
                 │ HTTP/REST API
                 ▼
┌─────────────────────────────────────────┐
│    FastAPI Backend (Docker)             │
│       http://localhost:8000             │
│  ┌─────────────────────────────────┐   │
│  │  - JWT Authentication           │   │
│  │  - CRUD Endpoints                │   │
│  │  - Business Logic                │   │
│  └─────────────┬───────────────────┘   │
└────────────────┼───────────────────────┘
                 │ SQLAlchemy ORM
                 ▼
┌─────────────────────────────────────────┐
│   PostgreSQL Database (Docker)          │
│       postgresql://db:5432              │
│  ┌─────────────────────────────────┐   │
│  │  - users                        │   │
│  │  - categories                    │   │
│  │  - products                      │   │
│  │  - stock_movements               │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

---

## 🔍 Health Checks

### Backend Health Check

The backend includes automatic health checks:

```bash
# Via Docker
docker-compose ps

# Via curl
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Stock Management API"
}
```

### Database Health Check

```bash
# Check PostgreSQL is ready
docker-compose exec db pg_isready -U stockuser -d stock_management
```

---

## 🐛 Troubleshooting

### Backend won't start

**Problem:** Backend container keeps restarting

**Solution:**
```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Database not ready - wait 30 seconds and check again
# 2. Port 8000 already in use
docker-compose down
# Kill process using port 8000
docker-compose up -d
```

### Database connection failed

**Problem:** Backend can't connect to database

**Solution:**
```bash
# Verify database is running
docker-compose ps db

# Check database logs
docker-compose logs db

# Restart database
docker-compose restart db

# Wait for health check
docker-compose ps
```

### Migration errors

**Problem:** Alembic migration fails

**Solution:**
```bash
# Access backend container
docker-compose exec backend sh

# Check current migration
alembic current

# Reset to base (CAUTION: drops all data)
alembic downgrade base
alembic upgrade head

# Exit
exit
```

### Port conflicts

**Problem:** Port 8000 or 5432 already in use

**Solution:**
```bash
# Change ports in docker-compose.yml
# For backend (change 8000:8000 to 8001:8000)
ports:
  - "8001:8000"

# For database (change 5432:5432 to 5433:5432)
ports:
  - "5433:5432"

# Update DATABASE_URL if needed
```

---

## 📦 Building Custom Image

### Build backend image manually

```bash
# Build image
docker build -t stock-management-api .

# Run container
docker run -d \
  --name stock-api \
  -p 8000:8000 \
  -e DATABASE_URL=postgresql://stockuser:stockpass123@db:5432/stock_management \
  -e SECRET_KEY=your-secret-key \
  stock-management-api
```

### Push to Docker Hub (optional)

```bash
# Tag image
docker tag stock-management-api yourusername/stock-management-api:latest

# Login to Docker Hub
docker login

# Push image
docker push yourusername/stock-management-api:latest
```

---

## 🚀 Production Deployment

### Environment Configuration

1. **Update SECRET_KEY**
   ```bash
   # Generate new key
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   
   # Set in .env or docker-compose.yml
   SECRET_KEY=your-production-secret-key
   ```

2. **Set DEBUG=False**
   ```yaml
   environment:
     - DEBUG=False
   ```

3. **Configure ALLOWED_ORIGINS**
   ```yaml
   environment:
     - ALLOWED_ORIGINS=https://yourdomain.com
   ```

4. **Use Strong Database Credentials**
   ```yaml
   environment:
     POSTGRES_USER: secure_user
     POSTGRES_PASSWORD: very_secure_password_123!@#
   ```

### Production docker-compose.yml

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - private

  backend:
    build: .
    restart: always
    depends_on:
      - db
    environment:
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@db:5432/${DB_NAME}
      - SECRET_KEY=${SECRET_KEY}
      - DEBUG=False
      - ALLOWED_ORIGINS=${ALLOWED_ORIGINS}
    ports:
      - "8000:8000"
    networks:
      - private
      - public

volumes:
  postgres_data:

networks:
  private:
    driver: bridge
  public:
    driver: bridge
```

### Nginx Reverse Proxy (Recommended)

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📊 Monitoring

### Container Resource Usage

```bash
# View resource usage
docker stats

# Specific container
docker stats stock-management-api
```

### Database Size

```bash
docker-compose exec db psql -U stockuser -d stock_management -c "
SELECT pg_size_pretty(pg_database_size('stock_management'));
"
```

---

## 🔄 Updating the Application

### Update backend code

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Run migrations
docker-compose exec backend alembic upgrade head
```

### Update dependencies

```bash
# Update requirements.txt
# Then rebuild
docker-compose build --no-cache backend
docker-compose up -d backend
```

---

## 📝 Best Practices

1. **Always use .env for sensitive data**
2. **Never commit .env to git**
3. **Use strong database passwords**
4. **Enable HTTPS in production**
5. **Regular database backups**
6. **Monitor container logs**
7. **Keep Docker images updated**
8. **Use health checks**
9. **Limit resource usage**
10. **Use non-root user in containers** (already configured)

---

## 🆘 Support

### Check logs
```bash
docker-compose logs -f
```

### Verify configuration
```bash
docker-compose config
```

### Clean everything (CAUTION: deletes all data)
```bash
docker-compose down -v
docker system prune -a
```

---

**Last updated:** December 18, 2025  
**Docker Compose Version:** 3.8  
**PostgreSQL Version:** 15-alpine  
**Python Version:** 3.12-slim
