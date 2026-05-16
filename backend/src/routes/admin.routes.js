const router = require("express").Router();
const User   = require("../models/user.model");
const { authenticate, authorize } = require("../middleware/auth.middleware");
const { getTotalOnChain, getSignerAddress } = require("../config/blockchain");

router.use(authenticate, authorize("admin"));

router.get("/users", async (req, res) => {
  try { res.json({ users: await User.find().sort({ createdAt: -1 }) }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

router.post("/users", async (req, res) => {
  try {
    const { name, email, password, role, instituteName } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: "Email already registered" });
    const user = await User.create({ name, email, password, role, instituteName });
    res.status(201).json({ message: "User created", user });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch("/users/:id/toggle", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? "activated" : "deactivated"}`, user });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get("/blockchain-status", async (req, res) => {
  try {
    const totalOnChain  = await getTotalOnChain();
    const signerAddress = getSignerAddress();
    res.json({ connected: totalOnChain !== null, signerAddress, totalCertificatesOnChain: totalOnChain, rpcUrl: process.env.BLOCKCHAIN_RPC_URL });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
