#!/usr/bin/env bash
set -e

echo "📦 Installing NOVA dependencies..."

# Install pnpm if not present
if ! command -v pnpm &>/dev/null; then
  echo "Installing pnpm..."
  npm install -g pnpm
fi

# Install JS/TS dependencies
echo "Installing JS/TS dependencies..."
pnpm install

# Install Python dependencies
echo "Installing Python dependencies..."
cd apps/api
pip install -r requirements.txt
cd ../..

# Install Playwright browsers (for browser agent)
echo "Installing Playwright browsers..."
cd packages/browser
pnpm exec playwright install chromium
cd ../..

echo ""
echo "✅ NOVA dependencies installed!"
echo ""
echo "Run './scripts/dev.sh' to start development."
