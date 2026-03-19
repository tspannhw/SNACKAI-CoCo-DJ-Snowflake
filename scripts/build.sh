#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$PROJECT_DIR"

echo "🎧 Building DJ Data Deck..."
echo "   Project: $PROJECT_DIR"

if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🔨 Building for production..."
npm run build

echo "✅ Build complete!"
echo "   Output: $PROJECT_DIR/dist"
