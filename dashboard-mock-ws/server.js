const { WebSocketServer } = require("ws");

const PORT = 8090;
const wss = new WebSocketServer({ port: PORT });

const riders = [
  { id: "ESP32_HELMET_001", lat: 32.0728, lng: 36.088, heading: 0.5, battery: 78 },
  { id: "ESP32_HELMET_002", lat: 32.076, lng: 36.093, heading: 2.0, battery: 62 },
  { id: "ESP32_HELMET_003", lat: 32.069, lng: 36.082, heading: 4.0, battery: 21 },
];

let sosActive = false;
let cycle = 0;

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

function moveRider(r) {
  r.heading += (Math.random() - 0.5) * 0.6;
  r.lat += Math.cos(r.heading) * 0.00015;
  r.lng += Math.sin(r.heading) * 0.00015;
  r.battery = Math.max(1, r.battery - 0.05);
}

function telemetryOf(r) {
  return JSON.stringify({
    type: "telemetry",
    deviceId: r.id,
    timestamp: nowSeconds(),
    data: {
      latitude: Number(r.lat.toFixed(6)),
      longitude: Number(r.lng.toFixed(6)),
      speed: Number((20 + Math.random() * 40).toFixed(1)),
      temperature: Number((30 + Math.random() * 6).toFixed(1)),
      batteryLevel: Math.round(r.battery),
    },
  });
}

function diagnosticsOf(r) {
  return JSON.stringify({
    type: "diagnostics",
    deviceId: r.id,
    timestamp: nowSeconds(),
    status: "healthy",
    components: {
      mpu6050: "operational",
      bluetooth: "connected",
      microphone: "active",
    },
  });
}

function sosOf(r, status) {
  return JSON.stringify({
    type: "sos",
    deviceId: r.id,
    timestamp: nowSeconds(),
    status,
    location: {
      latitude: Number(r.lat.toFixed(6)),
      longitude: Number(r.lng.toFixed(6)),
    },
  });
}

function broadcast(text) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(text);
  });
}

wss.on("connection", (socket) => {
  console.log("client connected");

  socket.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      console.log("received:", msg.type, msg.role ?? "");
    } catch {
      console.log("received a message that is not valid JSON");
    }
  });

  socket.on("close", () => console.log("client disconnected"));

  riders.forEach((r) => {
    socket.send(telemetryOf(r));
    socket.send(diagnosticsOf(r));
  });
  if (sosActive) socket.send(sosOf(riders[1], "triggered"));
});

setInterval(() => {
  cycle += 1;

  riders.forEach((r) => {
    moveRider(r);
    broadcast(telemetryOf(r));
  });

  if (cycle % 5 === 0) {
    riders.forEach((r) => broadcast(diagnosticsOf(r)));
  }

  if (cycle === 10) {
    sosActive = true;
    broadcast(sosOf(riders[1], "triggered"));
    console.log("SOS triggered by", riders[1].id);
  }
  if (cycle === 25) {
    sosActive = false;
    broadcast(sosOf(riders[1], "resolved"));
    console.log("SOS resolved for", riders[1].id);
  }
  if (cycle >= 40) cycle = 0;
}, 2000);

console.log(`Mock WebSocket server on ws://localhost:${PORT}`);