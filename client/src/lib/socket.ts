import { io, type Socket } from "socket.io-client";
import { API_URL, refreshSession } from "./http";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (socket) return socket;

  socket = io(API_URL, { withCredentials: true });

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
