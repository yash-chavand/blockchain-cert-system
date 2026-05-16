const jwt  = require("jsonwebtoken");
const User = require("../models/user.model");

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.isActive) return res.status(401).json({ error: "Invalid credentials" });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });
    res.json({ message: "Login successful", token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, instituteName: user.instituteName } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const register = async (req, res) => {
  try {
    const { name, email, password, role, instituteName } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: "Email already registered" });
    const user = await User.create({ name, email, password, role: role || "user", instituteName });
    res.status(201).json({ message: "Account created", token: generateToken(user._id), user: { id: user._id, name: user.name, email: user.email, role: user.role, instituteName: user.instituteName } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ user });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");
    if (!await user.comparePassword(currentPassword)) return res.status(400).json({ error: "Current password is incorrect" });
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password changed" });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

module.exports = { login, register, getProfile, changePassword };
