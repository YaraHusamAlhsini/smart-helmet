
const WebSocket = require("ws");

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const clients = new Set();

const lastBroadcast = new Map();

// Create WebSocket Server
const wss = new WebSocket.Server({ port: 8080 });

console.log("WebSocket Server is running on port 8080");

// Handle new connections
wss.on("connection", (socket) => {
    console.log("New client connected");

    socket.role = "unknown";
    console.log("TEST: connection handler is working");

    clients.add(socket);
    console.log("Connected clients:", clients.size);

    // Handle incoming messages
    socket.on("message", async (message) => {
        let payload;

        try {
            payload = JSON.parse(message.toString());
        } catch (error) {
            console.log("Invalid JSON message received");
            return;
        }

        if (payload.type === "register") {
            socket.role = payload.role;
            console.log("Client registered as:", socket.role);
            return;
        }

        if (payload.type !== "telemetry") {
            console.log("Unsupported message type");
            return;
        }
        
        if (socket.role !== "helmet") {
            console.log("Only helmets can send telemetry");
            return;
        }
        
        const { deviceId, timestamp, data } = payload;
        
        if (
            typeof deviceId !== "string" ||
            !deviceId.trim() ||
            !Number.isFinite(timestamp) ||
            !data ||
            !Number.isFinite(data.latitude) ||
            data.latitude < -90 ||
            data.latitude > 90 ||
            !Number.isFinite(data.longitude) ||
            data.longitude < -180 ||
            data.longitude > 180 ||
            !Number.isInteger(data.batteryLevel) ||
            data.batteryLevel < 0 ||
            data.batteryLevel > 100 ||
            !Number.isFinite(data.speed) ||
            !Number.isFinite(data.temperature)
        ) {
            console.log("Invalid telemetry payload");
            return;
        }
        
        console.log("Valid telemetry received:", payload);
        try {
            await prisma.telemetryLog.create({
                data: {
                    helmetId: deviceId,
                    latitude: data.latitude,
                    longitude: data.longitude,
                    batteryLevel: data.batteryLevel,
                    visorState: "unknown",
                    timestamp: new Date(timestamp * 1000)
                }
            });
        
            console.log("Telemetry saved to database");
        } catch (error) {
            console.log("Database save failed:", error.message);
            return;
        }

        const now = Date.now();
        const lastTime = lastBroadcast.get(deviceId) || 0;

        if (now - lastTime < 1000) {
    return;
}

lastBroadcast.set(deviceId, now);

        // Broadcast message to dashboard clients
        for (const client of clients) {
            if (
                client !== socket &&
                client.role === "dashboard" &&
                client.readyState === WebSocket.OPEN
            ) {
                client.send(message.toString());
            }
        }
    });

    // Handle client disconnection
    socket.on("close", () => {
        console.log("Client disconnected");

        clients.delete(socket);
        console.log("Connected clients:", clients.size);
    });
});
