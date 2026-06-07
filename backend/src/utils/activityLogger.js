import { ActivityLog } from "../models/FinanceModels.js";

export const logActivity = async (req, { action, module, entityId, metadata = {} }) => {
  try {
    await ActivityLog.create({
      actor: req.user?._id,
      action,
      module,
      entityId: entityId ? String(entityId) : undefined,
      metadata,
      ipAddress: req.ip
    });
  } catch (error) {
    console.error("Activity log failed", error.message);
  }
};
