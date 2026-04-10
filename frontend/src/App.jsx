// This component renders the page shell, connection controls, and the desktop viewer region.
import { useMemo, useState } from "react";
import VncViewer from "./components/VncViewer";
import "./App.css";

const DEFAULT_WS_URL = import.meta.env.VITE_VNC_WS_URL || "ws://localhost:8080";

function ConnectionPanel({ 
  status, 
  isConnectRequested, 
  username, 
  password, 
  onUsernameChange, 
  onPasswordChange, 
  onConnect, 
  onDisconnect 
}) {
  const statusLabel = useMemo(() => {
    switch (status) {
      case "connecting":
        return "🔗 Connecting...";
      case "connected":
        return "✓ Connected";
      case "reconnecting":
        return "⟳ Reconnecting...";
      case "auth-failed":
        return "✕ Auth Failed";
      default:
        return "◯ Disconnected";
    }
  }, [status]);

  return (
    <div className="connection-panel">
      <div className="connection-status">
        <div className={`status-indicator status-${status}`}></div>
        <span className={`status-text status-text-${status}`}>{statusLabel}</span>
      </div>

      <div className="connection-inputs">
        <div className="form-group">
          <label htmlFor="username-input" className="form-label">
            <span className="form-label-icon">👤</span>
            Username (optional)
          </label>
          <input
            id="username-input"
            className="form-input"
            type="text"
            value={username}
            onChange={(event) => onUsernameChange(event.target.value)}
            placeholder="Leave blank if not required"
            autoComplete="username"
            disabled={isConnectRequested && status !== "disconnected"}
          />
        </div>

        <div className="form-group">
          <label htmlFor="password-input" className="form-label">
            <span className="form-label-icon">🔑</span>
            VNC Password
          </label>
          <input
            id="password-input"
            className="form-input"
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            placeholder="Enter your VNC password"
            autoComplete="current-password"
            disabled={isConnectRequested && status !== "disconnected"}
          />
        </div>
      </div>

      <div className="connection-actions">
        <button
          className="btn btn-primary"
          type="button"
          onClick={onConnect}
          disabled={isConnectRequested && status !== "disconnected"}
        >
          🚀 Connect
        </button>

        <button
          className="btn btn-secondary"
          type="button"
          onClick={onDisconnect}
          disabled={!isConnectRequested && status === "disconnected"}
        >
          ⏹ Disconnect
        </button>
      </div>
    </div>
  );
}

function App() {
  const [isConnectRequested, setIsConnectRequested] = useState(false);
  const [status, setStatus] = useState("disconnected");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="header-content">
          <div className="header-branding">
            <p className="header-subtitle">Remote Desktop Access</p>
            <h1 className="header-title">NoVMC Viewer</h1>
            <p className="header-description">Connect to any VNC server instantly</p>
          </div>
          
          <ConnectionPanel
            status={status}
            isConnectRequested={isConnectRequested}
            username={username}
            password={password}
            onUsernameChange={setUsername}
            onPasswordChange={setPassword}
            onConnect={() => setIsConnectRequested(true)}
            onDisconnect={() => setIsConnectRequested(false)}
          />
        </div>
      </header>

      <section className="viewer-section">
        <div className="viewer-container">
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
