// This component renders the page shell, connection controls, and the desktop viewer region.
import { useMemo, useState } from "react";
import VncViewer from "./components/VncViewer";
import "./App.css";

const DEFAULT_WS_URL = import.meta.env.VITE_VNC_WS_URL || "ws://localhost:8080";

function App() {
  const [isConnectRequested, setIsConnectRequested] = useState(false);
  const [status, setStatus] = useState("disconnected");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const statusLabel = useMemo(() => {
    switch (status) {
      case "connecting":
        return "Connecting";
      case "connected":
        return "Connected";
      case "reconnecting":
        return "Reconnecting";
      case "auth-failed":
        return "Auth Failed";
      default:
        return "Disconnected";
    }
  }, [status]);

  return (
    <main className="app-shell">
      <header className="control-bar">
        <div>
          <p className="eyebrow">Raspberry Pi Remote Desktop</p>
          <h1>noVNC Proof of Concept</h1>
          <p className="subtle-text">WebSocket endpoint: {DEFAULT_WS_URL}</p>
        </div>

        <div className="control-panel">
          <div className={`status-pill status-${status}`}>{statusLabel}</div>

          <label className="password-field">
            <span className="password-label">Username</span>
            <input
              className="password-input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Optional username"
              autoComplete="username"
            />
          </label>

          <label className="password-field">
            <span className="password-label">VNC Password</span>
            <input
              className="password-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter VNC password"
              autoComplete="current-password"
            />
          </label>

          <button
            className="primary-button"
            type="button"
            onClick={() => setIsConnectRequested(true)}
            disabled={isConnectRequested && status !== "disconnected"}
          >
            Connect
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={() => setIsConnectRequested(false)}
            disabled={!isConnectRequested && status === "disconnected"}
          >
            Disconnect
          </button>
        </div>
      </header>

      <section className="viewer-section">
        <div className="viewer-frame">
          <VncViewer
            url={DEFAULT_WS_URL}
            username={username}
            password={password}
            connectRequested={isConnectRequested}
            onStatusChange={setStatus}
          />
        </div>
      </section>
    </main>
  );
}

export default App;
