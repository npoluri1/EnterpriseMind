#!/bin/bash
# EnterpriseMind - Complete Setup Script
# Run: bash scripts/setup.sh

set -e

echo "=============================="
echo " EnterpriseMind - Setup Script"
echo "=============================="

# Check prerequisites
command -v python3 >/dev/null 2>&1 || { echo "❌ Python 3 required"; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js required"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker required"; exit 1; }

# Copy env file
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created .env file - edit it with your credentials"
else
    echo "✅ .env file exists"
fi

# Install backend deps
echo "📦 Installing Python dependencies..."
cd backend
pip install -r requirements.txt -q
cd ..

# Install frontend deps
echo "📦 Installing Node dependencies..."
cd frontend
npm install --silent
cd ..

# Start infrastructure
echo "🐳 Starting infrastructure services (Milvus, Postgres, Neo4j, Redis)..."
docker compose up -d milvus postgres neo4j redis

echo ""
echo "=============================="
echo " ✅ EnterpriseMind Setup Complete!"
echo "=============================="
echo ""
echo "Next steps:"
echo "  1. Edit .env with your API tokens"
echo "  2. cd backend && uvicorn app.main:app --reload"
echo "  3. cd frontend && npm run dev"
echo "  4. Trigger sync: curl -X POST http://localhost:8000/api/v1/ingestion/sync?source=all"
echo "  5. Open http://localhost:3000"
echo ""
