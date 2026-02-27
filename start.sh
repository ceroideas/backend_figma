#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/v2"

# ── Kill any existing dev processes ──
echo "Cleaning up old processes..."
lsof -ti:3000 2>/dev/null | xargs kill -9 2>/dev/null || true
pkill -f "turbo.*dev" 2>/dev/null || true
pkill -f "next-server" 2>/dev/null || true
pkill -f "next dev" 2>/dev/null || true
pkill -f "tsx.*watch" 2>/dev/null || true
sleep 1

# ── Flags ──
FRESH=false
for arg in "$@"; do
  case "$arg" in
    --fresh) FRESH=true ;;
  esac
done

# ── Preflight checks ──
NODE_VERSION=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 20 ]; then
  echo "Error: Node.js >= 20 required (found: $(node -v 2>/dev/null || echo 'none'))"
  exit 1
fi

if ! command -v pnpm &>/dev/null; then
  echo "Installing pnpm..."
  npm install -g pnpm@9
fi

if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    echo "Created .env from .env.example — edit it with your credentials."
    exit 0
  else
    echo "Error: No .env file found."
    exit 1
  fi
fi

# ── Install deps only if node_modules missing ──
if [ "$FRESH" = true ] || [ ! -d node_modules ]; then
  echo "Installing dependencies..."
  pnpm install
else
  echo "Dependencies up to date (use --fresh to reinstall)"
fi

# ── Generate Prisma client only if schema changed ──
SCHEMA="packages/db/prisma/schema.prisma"
GENERATED=$(find node_modules/.pnpm -path '*@prisma+client*/node_modules/@prisma/client' -type d 2>/dev/null | head -1)
if [ "$FRESH" = true ] || [ -z "$GENERATED" ] || [ "$SCHEMA" -nt "$GENERATED" ]; then
  echo "Generating Prisma client..."
  pnpm db:generate
else
  echo "Prisma client up to date"
fi

# ── Push schema only with --fresh flag (safe default) ──
if [ "$FRESH" = true ]; then
  echo "Pushing schema to database..."
  pnpm db:push
else
  echo "Skipping db:push (use --fresh to sync schema)"
fi

# ── Clear Next.js cache only with --fresh flag ──
if [ "$FRESH" = true ]; then
  echo "Clearing Next.js cache..."
  rm -rf apps/web/.next
fi

# ── Start dev ──
# Only 2 processes: Next.js (web) + BullMQ worker
# No tsc --watch needed: Next.js transpiles from source via transpilePackages,
# worker resolves from source via --conditions=source export condition.
echo "Starting dev server..."
pnpm dev
