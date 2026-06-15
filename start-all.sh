#!/bin/bash

# Trap SIGINT (Ctrl+C) and SIGTERM to kill all background processes
trap cleanup INT TERM

cleanup() {
  echo ""
  echo "=== Stopping all services ==="
  kill $IDP_PID $SHOPPING_PID $PRIME_PID $MUSIC_PID 2>/dev/null
  exit 0
}

echo "=== Starting Prototype 3 Services (ABAC) ==="

# 1. Start IdP
echo "Starting Identity Provider on http://localhost:3000..."
(cd idp && node server.js > idp.log 2>&1 &)
IDP_PID=$!

# 2. Start Shopping Service
echo "Starting Shopping Service on http://localhost:3001..."
(cd shopping-service && node server.js > shopping.log 2>&1 &)
SHOPPING_PID=$!

# 3. Start Prime Service
echo "Starting Prime Service on http://localhost:3002..."
(cd prime-service && node server.js > prime.log 2>&1 &)
PRIME_PID=$!

# 4. Start Music Service
echo "Starting Music Service on http://localhost:3003..."
(cd music-service && node server.js > music.log 2>&1 &)
MUSIC_PID=$!

echo "--------------------------------------------------"
echo "All services are running!"
echo "- IdP: http://localhost:3000"
echo "- Shopping Service: http://localhost:3001"
echo "- Prime Service: http://localhost:3002"
echo "- Music Service: http://localhost:3003"
echo "--------------------------------------------------"
echo "Press Ctrl+C to stop all services."
echo ""

# Keep script running to listen for Ctrl+C
while true; do
  sleep 1
done
