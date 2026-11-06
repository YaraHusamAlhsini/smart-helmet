const WebSocket = require("ws");

const clients = new Set();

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
    socket.on("message", (message) => {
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

        console.log("Received telemetry:", payload);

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