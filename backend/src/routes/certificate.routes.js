const router = require("express").Router();
const { issueCertificate, verifyCertificate, getAllCertificates, getCertificate, revokeCertificate, getStats } = require("../controllers/certificate.controller");
const { authenticate, authorize } = require("../middleware/auth.middleware");

router.get("/verify/:certificateId", verifyCertificate);  // public

router.use(authenticate);
router.get("/stats",       authorize("admin","institute"), getStats);
router.get("/",            authorize("admin","institute"), getAllCertificates);
router.post("/issue",      authorize("admin","institute"), issueCertificate);
router.get("/:id",         authorize("admin","institute"), getCertificate);
router.patch("/:id/revoke",authorize("admin","institute"), revokeCertificate);

module.exports = router;
