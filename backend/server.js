/**
 * This server accepts browser WebSocket connections and forwards the raw VNC
 * protocol traffic to the Raspberry Pi over a standard TCP socket.
 */
const http = require("http");
const net = require("net");
const express = require("express");
const cors = require("cors");
const { WebSocket, WebSocketServer } = require("ws");

const VNC_TARGET_HOST = process.env.VNC_TARGET_HOST || "192.168.1.50";
const VNC_TARGET_PORT = Number(process.env.VNC_TARGET_PORT || 5900);
const HTTP_PORT = Number(process.env.PORT || 8080);
const SOCKET_IDLE_TIMEOUT_MS = Number(process.env.SOCKET_IDLE_TIMEOUT_MS || 0);

const app = express();

app.use(cors());

app.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    websocketEndpoint: `ws://localhost:${HTTP_PORT}`,
    vncTarget: `${VNC_TARGET_HOST}:${VNC_TARGET_PORT}`
  });
});

const server = http.createServer(app);
const websocketServer = new WebSocketServer({ server });

websocketServer.on("connection", (browserSocket, request) => {
  const clientAddress = request.socket.remoteAddress || "unknown";

  console.info(
    `[proxy] Browser connected from ${clientAddress}. Opening TCP tunnel to ${VNC_TARGET_HOST}:${VNC_TARGET_PORT}`
  );

  const vncSocket = net.createConnection({
    host: VNC_TARGET_HOST,
    port: VNC_TARGET_PORT
  });

  if (SOCKET_IDLE_TIMEOUT_MS > 0) {
    vncSocket.setTimeout(SOCKET_IDLE_TIMEOUT_MS, () => {
      console.warn(
        `[proxy] Closing idle VNC socket after ${SOCKET_IDLE_TIMEOUT_MS}ms without activity`
      );
      vncSocket.end();
    });
  }

  vncSocket.on("connect", () => {
    console.info(`[proxy] Connected to Raspberry Pi VNC server ${VNC_TARGET_HOST}:${VNC_TARGET_PORT}`);
  });

  vncSocket.on("data", (chunk) => {
    if (browserSocket.readyState === WebSocket.OPEN) {
      browserSocket.send(chunk, { binary: true });
    }
  });

  vncSocket.on("error", (error) => {
    console.error("[proxy] Upstream VNC socket error:", error.message);

    if (
      browserSocket.readyState === WebSocket.OPEN ||
      browserSocket.readyState === WebSocket.CONNECTING
    ) {
      browserSocket.close(1011, "VNC upstream error");
    }
  });

  vncSocket.on("close", () => {
    console.info("[proxy] VNC TCP connection closed");

    if (
      browserSocket.readyState === WebSocket.OPEN ||
      browserSocket.readyState === WebSocket.CONNECTING
    ) {
      browserSocket.close(1000, "VNC connection closed");
    }
  });

  browserSocket.on("message", (message) => {
    if (!vncSocket.destroyed) {
      vncSocket.write(message);
    }
  });

  browserSocket.on("close", (code, reasonBuffer) => {
    const reason = reasonBuffer.toString() || "no reason";
    console.info(`[proxy] Browser disconnected with code ${code} (${reason})`);

    if (!vncSocket.destroyed) {
      vncSocket.end();
    }
  });

  browserSocket.on("error", (error) => {
    console.error("[proxy] Browser WebSocket error:", error.message);

    if (!vncSocket.destroyed) {
      vncSocket.destroy();
    }
  });
});

server.listen(HTTP_PORT, () => {
  console.info(
    `[proxy] WebSocket proxy ready on ws://localhost:${HTTP_PORT} -> ${VNC_TARGET_HOST}:${VNC_TARGET_PORT}`
  );
});
