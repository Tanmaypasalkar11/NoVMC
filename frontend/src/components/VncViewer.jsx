// This component owns the noVNC connection and renders the remote desktop into a fullscreen container.
import { useCallback, useEffect, useRef } from "react";
import RFB from "@novnc/novnc/lib/rfb";

const RECONNECT_DELAY_MS = 3000;

function VncViewer({ url, username, password, connectRequested, onStatusChange }) {
  const viewerRef = useRef(null);
  const rfbRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const connectRequestedRef = useRef(connectRequested);
  const manualDisconnectRef = useRef(false);
  const connectToServerRef = useRef(() => {});
  const usernameRef = useRef(username);
  const passwordRef = useRef(password);

  useEffect(() => {
    connectRequestedRef.current = connectRequested;
  }, [connectRequested]);

  useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  useEffect(() => {
    passwordRef.current = password;
  }, [password]);

  const updateStatus = useCallback(
    (nextStatus) => {
      console.info(`[VNC] Status changed to "${nextStatus}"`);
      onStatusChange(nextStatus);
    },
    [onStatusChange]
  );

  const clearViewerSurface = useCallback(() => {
    if (viewerRef.current) {
      viewerRef.current.replaceChildren();
    }
  }, []);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const destroyRfb = useCallback(
    (shouldDisconnectSocket = true) => {
      const currentRfb = rfbRef.current;

      if (!currentRfb) {
        clearViewerSurface();
        return;
      }

      rfbRef.current = null;

      if (shouldDisconnectSocket) {
        try {
          currentRfb.disconnect();
        } catch (error) {
          console.warn("[VNC] Failed to disconnect cleanly:", error);
        }
      }

      clearViewerSurface();
    },
    [clearViewerSurface]
  );

  const scheduleReconnect = useCallback(() => {
    if (!connectRequestedRef.current || manualDisconnectRef.current) {
      return;
    }

    clearReconnectTimer();
    updateStatus("reconnecting");

    reconnectTimerRef.current = window.setTimeout(() => {
      reconnectTimerRef.current = null;
      connectRequestedRef.current = true;

      if (!rfbRef.current) {
        console.info("[VNC] Attempting automatic reconnect");
        connectToServerRef.current();
      }
    }, RECONNECT_DELAY_MS);
  }, [clearReconnectTimer, updateStatus]);

  const handleConnect = useCallback(() => {
    console.info("[VNC] Connected to remote desktop");
    updateStatus("connected");
  }, [updateStatus]);

  const handleCredentialsRequired = useCallback((event) => {
    const requestedTypes = event?.detail?.types || [];
    const nextCredentials = {};

    if (!rfbRef.current) {
      return;
    }

    console.info(
      `[VNC] Server requested credentials: ${requestedTypes.length > 0 ? requestedTypes.join(", ") : "unknown"}`
    );

    if (requestedTypes.length === 0 || requestedTypes.includes("password")) {
      if (passwordRef.current) {
        nextCredentials.password = passwordRef.current;
      }
    }

    if (requestedTypes.includes("username") && usernameRef.current) {
      nextCredentials.username = usernameRef.current;
    }

    if (requestedTypes.includes("target")) {
      console.warn("[VNC] Server requested a target session, which this proof of concept UI does not expose");
    }

    if (Object.keys(nextCredentials).length === 0) {
      console.warn("[VNC] Server requested credentials, but the required fields are not filled in");
      updateStatus("disconnected");
      manualDisconnectRef.current = true;
      destroyRfb(true);
      return;
    }

    console.info("[VNC] Sending VNC credentials");
    rfbRef.current.sendCredentials(nextCredentials);
  }, [destroyRfb, updateStatus]);

  const handleSecurityFailure = useCallback(
    (event) => {
      const status = event?.detail?.status;
      const reason = event?.detail?.reason || "Unknown authentication failure";

      console.error(`[VNC] Security negotiation failed. status=${status} reason=${reason}`);
      manualDisconnectRef.current = true;
      updateStatus("auth-failed");
      destroyRfb(true);
    },
    [destroyRfb, updateStatus]
  );

  const handleDisconnect = useCallback(
    (event) => {
      const wasClean = event?.detail?.clean ?? false;
      console.warn(`[VNC] Disconnected from remote desktop. clean=${wasClean}`);

      destroyRfb(false);

      if (manualDisconnectRef.current || !connectRequestedRef.current) {
        updateStatus("disconnected");
        return;
      }

      scheduleReconnect();
    },
    [destroyRfb, scheduleReconnect, updateStatus]
  );

  const connectToServer = useCallback(() => {
    if (!viewerRef.current || rfbRef.current) {
      return;
    }

    manualDisconnectRef.current = false;
    clearReconnectTimer();
    clearViewerSurface();
    updateStatus("connecting");
    console.info(`[VNC] Connecting to ${url}`);

    try {
      const initialCredentials = {};

      if (usernameRef.current) {
        initialCredentials.username = usernameRef.current;
      }

      if (passwordRef.current) {
        initialCredentials.password = passwordRef.current;
      }

      const rfb = new RFB(viewerRef.current, url, {
        shared: true,
        credentials: Object.keys(initialCredentials).length > 0 ? initialCredentials : undefined
      });

      rfb.viewOnly = false;
      rfb.scaleViewport = true;
      rfb.resizeSession = true;
      rfb.showDotCursor = true;
      rfb.background = "#050816";

      rfb.addEventListener("connect", handleConnect);
      rfb.addEventListener("credentialsrequired", handleCredentialsRequired);
      rfb.addEventListener("securityfailure", handleSecurityFailure);
      rfb.addEventListener("disconnect", handleDisconnect);

      rfbRef.current = rfb;
    } catch (error) {
      console.error("[VNC] Failed to create RFB session:", error);
      destroyRfb(false);
      scheduleReconnect();
    }
  }, [
    clearReconnectTimer,
    clearViewerSurface,
    destroyRfb,
    handleConnect,
    handleCredentialsRequired,
    handleDisconnect,
    handleSecurityFailure,
    scheduleReconnect,
    updateStatus,
    url
  ]);

  useEffect(() => {
    connectToServerRef.current = connectToServer;
  }, [connectToServer]);

  useEffect(() => {
    if (connectRequested) {
      connectToServer();
      return undefined;
    }

    manualDisconnectRef.current = true;
    clearReconnectTimer();
    destroyRfb(true);
    updateStatus("disconnected");

    return undefined;
  }, [clearReconnectTimer, connectRequested, connectToServer, destroyRfb, updateStatus]);

  useEffect(() => {
    return () => {
      manualDisconnectRef.current = true;
      clearReconnectTimer();
      destroyRfb(true);
    };
  }, [clearReconnectTimer, destroyRfb]);

  return (
    <div className="viewer-root">
      <div
        ref={viewerRef}
        className="viewer-canvas"
        aria-label="Remote desktop canvas"
      />
    </div>
  );
}

export default VncViewer;
