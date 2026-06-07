import { User } from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

const serializeUser = (user) => ({
  _id: user._id,
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  student: user.student
});

const authResponse = (user) => ({
  token: generateToken(user._id),
  user: serializeUser(user)
});

export const registerUser = async (req, res) => {
  const { name, email, password, role = "student", phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  if (!["admin", "student"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({ name, email, password, role, phone });
  res.status(201).json(authResponse(user));
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  res.json(authResponse(user));
};

export const getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(serializeUser(user));
};
