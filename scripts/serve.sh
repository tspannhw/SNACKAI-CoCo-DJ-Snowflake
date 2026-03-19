#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🌐 Serving DJ Data Deck (Production Build)..."

if [ ! -d "dist" ]; then
    echo "📦 Building first..."
    npm run build
fi

echo "   URL: http://localhost:4173"
npm run preview
