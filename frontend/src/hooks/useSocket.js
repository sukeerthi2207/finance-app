import { io } from "socket.io-client";
import { useEffect, useState } from "react";

export const useSocket = (userId) => {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const instance = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:4000", {
      transports: ["websocket"]
    });

    setSocket(instance);

    if (userId) {
      instance.emit("watchUser", userId);
    }

    return () => {
      instance.disconnect();
    };
  }, [userId]);

  return socket;
};
