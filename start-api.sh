#!/bin/bash
# Start the API server

cd /home/kaliuser/finance-dashboard/api

echo "Starting Finance Dashboard API Server..."
echo "Make sure to set your KIMI_API_KEY in the .env file before running this server."

# Check if node_modules exists, if not install dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the server
npm start