const crypto = require("crypto");

const generateCertificateHash = (d) => {
  const str = [d.certificateId, d.recipientName.trim().toLowerCase(), d.courseName.trim().toLowerCase(),
                d.instituteName.trim().toLowerCase(), d.issueDate, d.grade || ""].join("|").toLowerCase();
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
};

const generateCertificateId = () => {
  const year   = new Date().getFullYear();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `CERT-${year}-${random}`;
};

module.exports = { generateCertificateHash, generateCertificateId };
