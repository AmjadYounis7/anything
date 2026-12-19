import { io, type Socket } from "socket.io-client";
import { API_URL, refreshSession } from "./http";

let socket: Socket | null = null;

// One shared connection for the whole app, opened on first use.
// It sends the same auth cookie as the REST calls.
export function getSocket(): Socket {
  if (socket) return socket;

  socket = io(API_URL, { withCredentials: true });

  // The access cookie may have expired: refresh it once, then reconnect.
  socket.on("connect_error", async (error) => {
    if (error.message !== "unauthorized") return;
    if (await refreshSession()) socket?.connect();
  });

  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
