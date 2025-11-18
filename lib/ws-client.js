const WebSocket = require("ws");
const EventEmitter = require("events");

class WSClient extends EventEmitter {
  constructor({ url, token, protocols, reconnect }) {
    super();
    this.url = url;
    this.token = token;
    this.protocols = protocols;
    this.reconnectBase = reconnect || 5000;

    this.ws = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;

    this.connect();
  }

  connect() {
    this.clearReconnect();
    this.safeCloseSocket();

    const headers = this.token ? { Authorization: this.token } : {};

    try {
      this.ws = this.protocols
        ? new WebSocket(this.url, this.protocols, { headers })
        : new WebSocket(this.url, { headers });
    } catch (error) {
      this.emit("error", error);
      return this.scheduleReconnect();
    }

    this.ws.on("upgrade", (msg) => {
			this.emit("upgrade", msg);
    });

    this.ws.on("open", () => {
      this.reconnectAttempts = 0;
			if (this.ws && this.readyState === WebSocket.OPEN){
			}
      this.emit("open");
    });

    this.ws.on("message", (msg) => {
      this.emit("message", msg.toString());
    });

    this.ws.on("close", (code, reason) => {
      this.emit("reconecting", code, reason);
      this.scheduleReconnect();
    });

    this.ws.on("error", (err) => {
      this.emit("error", err);
      try { this.ws.close(); } catch {}
    });
  }

  send(payload) {
		if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(payload);
    }
  }

  scheduleReconnect() {
    this.clearReconnect();
    this.reconnectAttempts++;

    const delay = Math.min(
      30000,
      this.reconnectBase * Math.pow(2, this.reconnectAttempts - 1)
    );

    this.reconnectTimer = setTimeout(() => this.connect(), delay);
  }

  clearReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  safeCloseSocket() {
    if (this.ws) {
      try {
        this.ws.removeAllListeners();
        this.ws.terminate();
      } catch {}
      this.ws = null;
    }
  }

  close() {
    this.clearReconnect();
    this.safeCloseSocket();
  }
}

module.exports = WSClient;