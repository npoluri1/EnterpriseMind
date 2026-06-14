#!/bin/bash
# EnterpriseMind - Trigger Full Data Sync
# Run: bash scripts/sync_all.sh [source]

SOURCE=${1:-all}

echo "🔄 Triggering EnterpriseMind data sync for: $SOURCE"
curl -s -X POST "http://localhost:8000/api/v1/ingestion/sync?source=$SOURCE" | python3 -m json.tool
echo ""
echo "✅ Sync triggered. Check backend logs for progress."
