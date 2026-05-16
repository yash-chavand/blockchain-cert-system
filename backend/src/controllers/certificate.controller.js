const Certificate = require("../models/certificate.model");
const { generateCertificateHash, generateCertificateId } = require("../utils/hash.utils");
const { generateQRCode, generateCertificatePDF }         = require("../utils/certificate.utils");
const { issueCertificateOnChain, verifyCertificateOnChain, revokeCertificateOnChain } = require("../config/blockchain");

const issueCertificate = async (req, res) => {
  try {
    const { recipientName, recipientEmail, courseName, courseCode, grade, percentage, issueDate, expiryDate, instituteName, description, skills } = req.body;
    if (!recipientName || !courseName || !issueDate || !instituteName) return res.status(400).json({ error: "Missing required fields" });

    const certificateId = generateCertificateId();
    const dataHash = generateCertificateHash({ certificateId, recipientName, courseName, instituteName, issueDate: new Date(issueDate).toISOString().split("T")[0], grade: grade || "" });

    const cert = await Certificate.create({ certificateId, recipientName, recipientEmail, courseName, courseCode, grade, percentage, issueDate: new Date(issueDate), expiryDate: expiryDate ? new Date(expiryDate) : null, instituteName, issuedBy: req.user._id, dataHash, blockchainStatus: "pending", description, skills: skills || [] });

    // QR Code
    try {
      cert.qrCodeUrl = await generateQRCode(certificateId, `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify/${certificateId}`);
      await cert.save();
    } catch (e) { console.error("QR failed:", e.message); }

    // Blockchain
    let blockchainResult = null;
    try {
      blockchainResult = await issueCertificateOnChain(certificateId, "0x" + dataHash);
      cert.transactionHash  = blockchainResult.transactionHash;
      cert.blockNumber      = blockchainResult.blockNumber;
      cert.blockchainStatus = "confirmed";
      await cert.save();
    } catch (e) {
      console.error("Blockchain failed:", e.message);
      cert.blockchainStatus = "failed";
      await cert.save();
    }

    // PDF
    try {
      cert.pdfUrl = await generateCertificatePDF({ certificateId, recipientName, courseName, instituteName, issueDate, grade, percentage, dataHash }, cert.qrCodeUrl);
      await cert.save();
    } catch (e) { console.error("PDF failed:", e.message); }

    res.status(201).json({ message: "Certificate issued successfully", certificate: cert });
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ error: "Duplicate certificate" });
    res.status(500).json({ error: e.message });
  }
};

const verifyCertificate = async (req, res) => {
  try {
    const { certificateId } = req.params;
    const cert = await Certificate.findOne({ certificateId }).populate("issuedBy", "name email instituteName");
    if (!cert) return res.json({ valid: false, status: "NOT_FOUND", message: "Certificate not found. It may be fake or invalid.", certificateId });
    if (cert.status === "revoked") return res.json({ valid: false, status: "REVOKED", message: "This certificate has been revoked.", certificate: { certificateId: cert.certificateId, recipientName: cert.recipientName, revokedAt: cert.revokedAt, revokedReason: cert.revokedReason } });

    let blockchainVerification = { blockchainConnected: false };
    try { blockchainVerification = await verifyCertificateOnChain(certificateId, null); } catch (e) { console.error("Verify blockchain error:", e.message); }

    const isValid = cert.status === "active" && (blockchainVerification.blockchainConnected ? blockchainVerification.exists && blockchainVerification.isValid : true);

    res.json({
      valid: isValid,
      status: isValid ? "VALID" : "INVALID",
      message: isValid ? "Certificate is authentic and verified on blockchain" : "Certificate verification failed",
      certificate: {
        certificateId: cert.certificateId, recipientName: cert.recipientName, recipientEmail: cert.recipientEmail,
        courseName: cert.courseName, courseCode: cert.courseCode, grade: cert.grade, percentage: cert.percentage,
        issueDate: cert.issueDate, expiryDate: cert.expiryDate, instituteName: cert.instituteName,
        issuedBy: cert.issuedBy, dataHash: cert.dataHash, qrCodeUrl: cert.qrCodeUrl, pdfUrl: cert.pdfUrl, status: cert.status, createdAt: cert.createdAt,
      },
      blockchain: {
        connected: blockchainVerification.blockchainConnected,
        onChain:   blockchainVerification.exists || false,
        chainValid: blockchainVerification.isValid || false,
        transactionHash: cert.transactionHash,
        blockNumber:     cert.blockNumber,
        issuedAt:        blockchainVerification.issuedAt,
      },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const getAllCertificates = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const filter = {};
    if (req.user.role === "institute") filter.issuedBy = req.user._id;
    if (status) filter.status = status;
    if (search) filter.$or = [{ recipientName: { $regex: search, $options: "i" } }, { certificateId: { $regex: search, $options: "i" } }, { courseName: { $regex: search, $options: "i" } }];

    const total = await Certificate.countDocuments(filter);
    const certificates = await Certificate.find(filter).populate("issuedBy", "name email instituteName").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    res.json({ certificates, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const getCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id).populate("issuedBy", "name email instituteName");
    if (!cert) return res.status(404).json({ error: "Certificate not found" });
    res.json({ certificate: cert });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const revokeCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findById(req.params.id);
    if (!cert) return res.status(404).json({ error: "Certificate not found" });
    if (cert.status === "revoked") return res.status(400).json({ error: "Already revoked" });
    try { await revokeCertificateOnChain(cert.certificateId); } catch (e) { console.error("Blockchain revoke failed:", e.message); }
    cert.status = "revoked"; cert.revokedAt = new Date(); cert.revokedReason = req.body.reason || "Revoked by admin";
    await cert.save();
    res.json({ message: "Certificate revoked", certificate: cert });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

const getStats = async (req, res) => {
  try {
    const filter = req.user.role === "institute" ? { issuedBy: req.user._id } : {};
    const [total, active, revoked, expired] = await Promise.all([Certificate.countDocuments(filter), Certificate.countDocuments({ ...filter, status: "active" }), Certificate.countDocuments({ ...filter, status: "revoked" }), Certificate.countDocuments({ ...filter, status: "expired" })]);
    const recent = await Certificate.find(filter).sort({ createdAt: -1 }).limit(5).select("certificateId recipientName courseName status createdAt");
    res.json({ stats: { total, active, revoked, expired }, recent });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

module.exports = { issueCertificate, verifyCertificate, getAllCertificates, getCertificate, revokeCertificate, getStats };
