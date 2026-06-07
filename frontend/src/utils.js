export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value || 0);

export const formatTimeLeft = (endTime) => {
  const diff = new Date(endTime).getTime() - Date.now();

  if (diff <= 0) {
    return "Auction Ended";
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  return `${hours}h ${minutes}m ${seconds}s`;
};

export const resolveImage = (image) => {
  if (!image) {
    return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80";
  }

  if (
    image.startsWith("http") ||
    image.startsWith("data:") ||
    image.startsWith("blob:") ||
    image.startsWith("/assets/")
  ) {
    return image;
  }

  return `${import.meta.env.VITE_SOCKET_URL || "http://localhost:4000"}${image}`;
};
