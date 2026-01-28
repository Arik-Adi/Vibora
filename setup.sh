#!/bin/bash
echo "Setting up Vibora..."

# Start Backend
echo "Installing Backend Dependencies..."
cd vibora-api
npm install
cd ..

# Start Frontend
echo "Installing Frontend Dependencies..."
cd vibora-web
npm install
cd ..

# Start Docker
echo "Starting Database..."
docker-compose up -d

echo "Setup Complete!"
