export const requireFields = (...fields) => (req, res, next) => {
  const missing = fields.filter((field) => req.body[field] === undefined || req.body[field] === "");
  if (missing.length) {
    return res.status(400).json({ message: `Missing required field(s): ${missing.join(", ")}` });
  }
  next();
};

export const validateAmount = (field = "amount") => (req, res, next) => {
  if (req.body[field] !== undefined && Number(req.body[field]) <= 0) {
    return res.status(400).json({ message: `${field} must be greater than zero` });
  }
  next();
};
