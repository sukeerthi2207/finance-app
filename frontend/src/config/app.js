export const STORAGE_KEYS = {
  token: "nec-finance-token",
  user: "nec-finance-user",
  theme: "nec-theme"
};

export const SYNC_EVENT = "nec-finance:data-sync";

export const migrateLegacyStorage = () => {
  Object.keys(localStorage).forEach((key) => {
    if (/^edu.+finance/i.test(key)) {
      localStorage.removeItem(key);
    }
  });
};
