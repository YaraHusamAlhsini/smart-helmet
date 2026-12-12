# Dashboard mock WebSocket server

Fake telemetry source for developing the dispatcher dashboard (`../dashboard`).
It is NOT the official backend.

## Run
npm install
node server.js        # listens on ws://localhost:8090

## What it sends (shapes follow the JSON Contracts)
- telemetry for 3 fake helmets, every 2 seconds
- diagnostics every 10 seconds
- an SOS cycle for ESP32_HELMET_002: triggered after about 20 s, resolved after about 50 s

## Dashboard
cd ../dashboard
npm install
npm run dev

To use the real backend later, set NEXT_PUBLIC_WS_URL (default: ws://localhost:8090).