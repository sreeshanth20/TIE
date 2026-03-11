#!/bin/bash
# TIE — Travel Intelligence Engine — Quick Setup Script
set -e

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   TIE — Travel Intelligence Engine Setup     ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Backend setup
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ ! -f .env ]; then
  cp .env.example .env
  echo "⚠️  Created backend/.env — please add your API keys!"
fi
cd ..

# Frontend setup
echo "📦 Installing frontend dependencies..."
cd frontend
npm install
if [ ! -f .env ]; then
  cp .env.example .env
  echo "✅ Created frontend/.env"
fi
cd ..

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   Setup Complete!                            ║"
echo "╠══════════════════════════════════════════════╣"
echo "║                                              ║"
echo "║   Required: Add your keys to backend/.env   ║"
echo "║   → GEMINI_API_KEY (aistudio.google.com)    ║"
echo "║   → GOOGLE_PLACES_API_KEY (console.cloud)   ║"
echo "║   → MONGODB_URI (cloud.mongodb.com)         ║"
echo "║                                              ║"
echo "║   To start:                                  ║"
echo "║   Terminal 1: cd backend && npm run dev      ║"
echo "║   Terminal 2: cd frontend && npm run dev     ║"
echo "║                                              ║"
echo "║   Frontend: http://localhost:5173            ║"
echo "║   Backend:  http://localhost:5000            ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
