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
  const [showSettings, setShowSettings] = useState(false);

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
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-brand">
            <div className="logo">
              <span className="logo-icon">▸</span>
              <h1>NoVMC</h1>
            </div>
          </div>

          <div className="navbar-center">
            <div className={`status-badge status-${status}`}>
              <div className="status-dot"></div>
              <span>{statusLabel}</span>
            </div>
          </div>

          <div className="navbar-actions">
            <button
              className="settings-btn"
              onClick={() => setShowSettings(!showSettings)}
              title="Settings"
            >
              ⚙
            </button>
          </div>
        </div>
      </nav>

      {showSettings && (
        <>
          <div
            className="settings-overlay"
            onClick={() => setShowSettings(false)}
          />
          <div className="settings-panel">
            <div className="settings-container">
              <div className="settings-row">
                <div className="settings-field">
                  <label htmlFor="username" className="field-label">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Optional"
                    className="field-input"
                    disabled={isConnectRequested && status !== "disconnected"}
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="password" className="field-label">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="VNC password"
                    className="field-input"
                    disabled={isConnectRequested && status !== "disconnected"}
                  />
                </div>

                <div className="settings-actions">
                  <button
                    className="action-btn connect-btn"
                    onClick={() => setIsConnectRequested(true)}
                    disabled={isConnectRequested && status !== "disconnected"}
                  >
                    Connect
                  </button>

                  <button
                    className="action-btn disconnect-btn"
                    onClick={() => setIsConnectRequested(false)}
                    disabled={!isConnectRequested && status === "disconnected"}
                  >
                    Disconnect
                  </button>

                  <button
                    className="close-btn"
                    onClick={() => setShowSettings(false)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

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
