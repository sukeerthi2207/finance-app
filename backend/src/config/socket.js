let ioInstance;

export const setIo = (io) => {
  ioInstance = io;
};

export const getIo = () => ioInstance;

export const emitFinanceUpdate = (event, payload = {}) => {
  if (!ioInstance) return;
  ioInstance.emit("finance:update", { event, payload, at: new Date().toISOString() });
};
