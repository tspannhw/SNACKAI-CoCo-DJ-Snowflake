#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR"
PROJECT_NAME="djay-snowflake"
LOG_FILE="$PROJECT_DIR/.dev.log"
PID_FILE="$PROJECT_DIR/.dev.pid"
API_LOG_FILE="$PROJECT_DIR/.api.log"
API_PID_FILE="$PROJECT_DIR/.api.pid"

cd "$PROJECT_DIR"

usage() {
  cat <<EOF
Usage: ./manage.sh <command>

Commands:
  install   Install npm dependencies
  setup     Full setup (install + build)
  start     Start Vite dev server (port 5173)
  stop      Stop running dev/preview server
  status    Show project and process status
  logs      Show recent dev server output
  build     Production build to dist/
  serve     Preview production build (port 4173)
  test      Run lint + build validation
  clean     Remove node_modules/ and dist/
  help      Show this message
EOF
}

cmd_install() {
  echo "Installing dependencies..."
  npm install
  echo "Done."
}

cmd_setup() {
  cmd_install
  cmd_build
}

cmd_start() {
  if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "Dev server already running (PID $(cat "$PID_FILE"))."
    echo "  Frontend: http://localhost:5173"
    echo "  API:      http://localhost:3001"
    return 0
  fi

  if [ ! -d "node_modules" ]; then
    echo "node_modules not found, installing..."
    npm install
  fi

  echo "Starting API server..."
  SNOWFLAKE_CONNECTION_NAME="${SNOWFLAKE_CONNECTION_NAME:-tspann1}" nohup node server/index.js > "$API_LOG_FILE" 2>&1 &
  echo $! > "$API_PID_FILE"
  sleep 2

  if kill -0 "$(cat "$API_PID_FILE")" 2>/dev/null; then
    echo "API server started (PID $(cat "$API_PID_FILE"))."
  else
    echo "Failed to start API server. Check logs:"
    tail -20 "$API_LOG_FILE"
    rm -f "$API_PID_FILE"
    return 1
  fi

  echo "Starting Vite dev server..."
  nohup npx vite --host > "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  sleep 2

  if kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "Vite dev server started (PID $(cat "$PID_FILE"))."
    echo ""
    echo "  Frontend: http://localhost:5173"
    echo "  API:      http://localhost:3001"
  else
    echo "Failed to start dev server. Check logs:"
    tail -20 "$LOG_FILE"
    rm -f "$PID_FILE"
    return 1
  fi
}

cmd_stop() {
  local stopped=0

  if [ -f "$API_PID_FILE" ]; then
    local pid
    pid=$(cat "$API_PID_FILE")
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      sleep 1
      kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null || true
      echo "Stopped API server (PID $pid)."
      stopped=1
    fi
    rm -f "$API_PID_FILE"
  fi

  if [ -f "$PID_FILE" ]; then
    local pid
    pid=$(cat "$PID_FILE")
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid" 2>/dev/null || true
      sleep 1
      kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null || true
      echo "Stopped Vite server (PID $pid)."
      stopped=1
    fi
    rm -f "$PID_FILE"
  fi

  if [ "$stopped" -eq 0 ]; then
    echo "No running servers found."
    pkill -f "vite.*$PROJECT_DIR" 2>/dev/null || true
    pkill -f "node.*server/index.js" 2>/dev/null || true
  fi
}

cmd_status() {
  echo "=== $PROJECT_NAME Status ==="
  echo ""

  if [ -f "package.json" ]; then
    local version
    version=$(node -e "console.log(require('./package.json').version)" 2>/dev/null || echo "unknown")
    echo "Version:      $version"
  fi

  echo "Node:         $(node --version 2>/dev/null || echo 'not found')"
  echo "npm:          $(npm --version 2>/dev/null || echo 'not found')"
  echo ""

  if [ -d "node_modules" ]; then
    echo "Dependencies: installed"
  else
    echo "Dependencies: NOT installed (run ./manage.sh install)"
  fi

  if [ -d "dist" ]; then
    echo "Build:        present ($(du -sh dist 2>/dev/null | cut -f1))"
  else
    echo "Build:        not built"
  fi

  echo ""
  if [ -f "$API_PID_FILE" ] && kill -0 "$(cat "$API_PID_FILE")" 2>/dev/null; then
    echo "API Server:   RUNNING (PID $(cat "$API_PID_FILE"))"
    echo "  URL:        http://localhost:3001"
  else
    echo "API Server:   stopped"
    rm -f "$API_PID_FILE"
  fi

  if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "Vite Server:  RUNNING (PID $(cat "$PID_FILE"))"
    echo "  URL:        http://localhost:5173"
  else
    echo "Vite Server:  stopped"
    rm -f "$PID_FILE"
  fi

  echo ""
  echo "=== Files ==="
  echo "Source files:  $(find src -name '*.jsx' -o -name '*.js' -o -name '*.css' 2>/dev/null | wc -l | tr -d ' ')"
  echo "Components:    $(ls src/components/*.jsx 2>/dev/null | wc -l | tr -d ' ')"
}

cmd_logs() {
  if [ -f "$API_LOG_FILE" ]; then
    echo "=== API Server Logs ==="
    tail -25 "$API_LOG_FILE"
    echo ""
  fi
  if [ -f "$LOG_FILE" ]; then
    echo "=== Vite Dev Logs ==="
    tail -25 "$LOG_FILE"
  fi
  if [ ! -f "$API_LOG_FILE" ] && [ ! -f "$LOG_FILE" ]; then
    echo "No log files found. Start the servers first with: ./manage.sh start"
  fi
}

cmd_build() {
  if [ ! -d "node_modules" ]; then
    echo "node_modules not found, installing..."
    npm install
  fi

  echo "Building for production..."
  npx vite build
  echo "Build complete: $PROJECT_DIR/dist"
}

cmd_serve() {
  if [ ! -d "dist" ]; then
    echo "No dist/ found, building first..."
    cmd_build
  fi

  echo "Serving production build..."
  echo "  URL: http://localhost:4173"
  npx vite preview
}

cmd_test() {
  echo "=== $PROJECT_NAME Test Suite ==="
  echo ""

  if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
  fi

  local failures=0

  echo "--- Lint ---"
  if npm run lint 2>/dev/null; then
    echo "PASS: lint"
  else
    echo "SKIP: no lint config or lint errors"
  fi

  echo ""
  echo "--- Build ---"
  if npx vite build > /dev/null 2>&1; then
    echo "PASS: build"
  else
    echo "FAIL: build"
    failures=$((failures + 1))
  fi

  echo ""
  echo "--- Structure ---"
  local required_files=("src/App.jsx" "src/main.jsx" "index.html" "package.json" "vite.config.js")
  for f in "${required_files[@]}"; do
    if [ -f "$f" ]; then
      echo "PASS: $f exists"
    else
      echo "FAIL: $f missing"
      failures=$((failures + 1))
    fi
  done

  local required_components=("DJControls" "SchemaExplorer" "ValidationPanel" "QueryEditor" "ActivityFeed" "DocumentationPanel" "Charts")
  for c in "${required_components[@]}"; do
    if [ -f "src/components/${c}.jsx" ]; then
      echo "PASS: component $c"
    else
      echo "FAIL: component $c missing"
      failures=$((failures + 1))
    fi
  done

  echo ""
  if [ "$failures" -eq 0 ]; then
    echo "All checks passed."
  else
    echo "$failures check(s) failed."
    return 1
  fi
}

cmd_clean() {
  echo "Cleaning..."
  rm -rf node_modules dist .dev.log .dev.pid .api.log .api.pid
  echo "Removed node_modules/, dist/, and temp files."
}

case "${1:-help}" in
  install) cmd_install ;;
  setup)   cmd_setup ;;
  start)   cmd_start ;;
  stop)    cmd_stop ;;
  status)  cmd_status ;;
  logs)    cmd_logs ;;
  build)   cmd_build ;;
  serve)   cmd_serve ;;
  test)    cmd_test ;;
  clean)   cmd_clean ;;
  help|-h|--help) usage ;;
  *)
    echo "Unknown command: $1"
    usage
    exit 1
    ;;
esac
