const router = require("express").Router();
const { login, register, getProfile, changePassword } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");

router.post("/login",    login);
router.post("/register", register);
router.get("/me",        authenticate, getProfile);
router.patch("/change-password", authenticate, changePassword);

module.exports = router;
