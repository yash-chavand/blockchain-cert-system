const QRCode     = require("qrcode");
const PDFDocument = require("pdfkit");
const path        = require("path");
const fs          = require("fs");

const uploadsDir = path.join(__dirname, "../../uploads");
const qrDir      = path.join(uploadsDir, "qr");
const pdfDir     = path.join(uploadsDir, "pdf");
[uploadsDir, qrDir, pdfDir].forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

const generateQRCode = async (certificateId, verifyUrl) => {
  const filename = `qr-${certificateId}.png`;
  await QRCode.toFile(path.join(qrDir, filename), verifyUrl || `http://localhost:3000/verify/${certificateId}`, {
    errorCorrectionLevel: "H", type: "png", margin: 2,
    color: { dark: "#1a1a2e", light: "#FFFFFF" }, width: 300,
  });
  return `/uploads/qr/${filename}`;
};

const generateCertificatePDF = async (certData, qrCodePath) => {
  return new Promise((resolve, reject) => {
    const filename = `cert-${certData.certificateId}.pdf`;
    const filePath = path.join(pdfDir, filename);
    const doc      = new PDFDocument({ size: "A4", layout: "landscape", margins: { top: 50, bottom: 50, left: 60, right: 60 } });
    const stream   = fs.createWriteStream(filePath);
    doc.pipe(stream);

    const W = doc.page.width, H = doc.page.height;

    doc.rect(0, 0, W, H).fill("#0f0e17");
    doc.rect(20, 20, W - 40, H - 40).lineWidth(3).stroke("#e8c547");

    doc.fillColor("#e8c547").fontSize(11).font("Helvetica-Bold").text("BLOCKCHAIN VERIFIED", 0, 45, { align: "center", characterSpacing: 4 });
    doc.fillColor("#ffffff").fontSize(15).font("Helvetica").text(certData.instituteName.toUpperCase(), 0, 70, { align: "center", characterSpacing: 2 });
    doc.fillColor("#e8c547").fontSize(34).font("Helvetica-Bold").text("Certificate of Achievement", 0, 110, { align: "center" });
    doc.moveTo(100, 165).lineTo(W - 100, 165).lineWidth(1).stroke("#e8c54770");
    doc.fillColor("#cccccc").fontSize(13).font("Helvetica").text("This is to certify that", 0, 183, { align: "center" });
    doc.fillColor("#ffffff").fontSize(30).font("Helvetica-Bold").text(certData.recipientName, 0, 207, { align: "center" });
    doc.fillColor("#cccccc").fontSize(13).font("Helvetica").text("has successfully completed the course", 0, 253, { align: "center" });
    doc.fillColor("#e8c547").fontSize(20).font("Helvetica-Bold").text(certData.courseName, 0, 276, { align: "center" });
    if (certData.grade) doc.fillColor("#aaaaaa").fontSize(12).font("Helvetica").text(`Grade: ${certData.grade}${certData.percentage ? `  |  Score: ${certData.percentage}%` : ""}`, 0, 310, { align: "center" });
    doc.moveTo(100, 338).lineTo(W - 100, 338).lineWidth(1).stroke("#e8c54770");

    const bY = 354;
    doc.fillColor("#999999").fontSize(9).text("DATE OF ISSUE", 80, bY, { characterSpacing: 1 });
    doc.fillColor("#ffffff").fontSize(13).font("Helvetica-Bold").text(new Date(certData.issueDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), 80, bY + 16);
    doc.fillColor("#999999").fontSize(9).font("Helvetica").text("CERTIFICATE ID", 0, bY, { align: "center", characterSpacing: 1 });
    doc.fillColor("#e8c547").fontSize(11).font("Helvetica-Bold").text(certData.certificateId, 0, bY + 16, { align: "center" });
    doc.fillColor("#555555").fontSize(7).font("Helvetica").text(`Hash: ${certData.dataHash.substring(0, 32)}...`, 0, bY + 36, { align: "center" });

    if (qrCodePath) {
      const absQr = path.join(__dirname, "../../", qrCodePath);
      if (fs.existsSync(absQr)) {
        doc.image(absQr, W - 148, bY - 8, { width: 86, height: 86 });
        doc.fillColor("#999999").fontSize(7).text("Scan to verify", W - 152, bY + 80, { width: 94 });
      }
    }

    doc.fillColor("#1a472a").roundedRect(W / 2 - 88, H - 43, 176, 20, 4).fill();
    doc.fillColor("#4ade80").fontSize(8).font("Helvetica-Bold").text("VERIFIED ON ETHEREUM BLOCKCHAIN", W / 2 - 82, H - 36, { width: 164, align: "center" });

    doc.end();
    stream.on("finish", () => resolve(`/uploads/pdf/${filename}`));
    stream.on("error", reject);
  });
};

module.exports = { generateQRCode, generateCertificatePDF };
