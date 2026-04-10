# noVNC Raspberry Pi Proof of Concept

This project provides a complete noVNC proof of concept with:

- A React frontend that renders the Raspberry Pi desktop in the browser
- A Node.js backend that proxies WebSocket traffic to the Raspberry Pi VNC server
- A clean UI with connect, disconnect, status, fullscreen desktop view, and auto reconnect support

## Folder Structure

```text
noVMC/
├── backend/
│   ├── package.json
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        └── components/
            └── VncViewer.jsx
```

## What Each Part Does

- `frontend/src/App.jsx`: Builds the UI page with buttons, status text, and the fullscreen desktop area
- `frontend/src/components/VncViewer.jsx`: Creates and manages the noVNC `RFB` connection lifecycle
- `backend/server.js`: Proxies browser WebSocket traffic to the Raspberry Pi VNC server at `192.168.1.50:5900`

## Run The Backend

```bash
cd /Users/tanmay/Desktop/noVMC/backend
npm install
npm start
```

The backend listens on:

- `ws://localhost:8080`
- `http://localhost:8080/health`

## Run The Frontend

```bash
cd /Users/tanmay/Desktop/noVMC/frontend
npm install
npm start
```

Open the React app in your browser at:

- `http://localhost:3000`

## Notes

- Make sure the Raspberry Pi VNC server is running and reachable at `192.168.1.50:5900`
- The frontend defaults to `ws://localhost:8080`
- You can override the backend target with environment variables if needed:

```bash
VNC_TARGET_HOST=192.168.1.50 VNC_TARGET_PORT=5900 PORT=8080 npm start
```
