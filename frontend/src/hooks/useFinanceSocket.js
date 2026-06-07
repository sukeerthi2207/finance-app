import { useEffect } from "react";
import { io } from "socket.io-client";
import { SYNC_EVENT } from "../config/app.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";
const SOCKET_URL = API_BASE.replace(/\/api\/?$/, "");

export const useFinanceSocket = (onUpdate) => {
  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });

    socket.on("finance:update", (payload) => {
      onUpdate?.(payload);
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: payload }));
    });

    return () => socket.disconnect();
  }, [onUpdate]);
};
