const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema({
  certificateId:   { type: String, required: true, unique: true, trim: true, uppercase: true },
  recipientName:   { type: String, required: true, trim: true },
  recipientEmail:  { type: String, trim: true, lowercase: true },
  courseName:      { type: String, required: true, trim: true },
  courseCode:      { type: String, trim: true, uppercase: true },
  grade:           { type: String, trim: true },
  percentage:      { type: Number, min: 0, max: 100 },
  issueDate:       { type: Date, required: true },
  expiryDate:      { type: Date, default: null },
  instituteName:   { type: String, required: true, trim: true },
  issuedBy:        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  dataHash:        { type: String, required: true, unique: true },
  transactionHash: { type: String, default: null },
  blockNumber:     { type: Number, default: null },
  blockchainStatus:{ type: String, enum: ["pending","confirmed","failed"], default: "pending" },
  status:          { type: String, enum: ["active","revoked","expired"], default: "active" },
  revokedAt:       { type: Date, default: null },
  revokedReason:   { type: String, default: null },
  qrCodeUrl:       { type: String, default: null },
  pdfUrl:          { type: String, default: null },
  description:     { type: String, trim: true },
  skills:          [{ type: String, trim: true }],
}, { timestamps: true });

module.exports = mongoose.model("Certificate", certificateSchema);
