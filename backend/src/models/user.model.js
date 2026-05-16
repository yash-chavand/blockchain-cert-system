const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:      { type: String, required: true, minlength: 6, select: false },
  role:          { type: String, enum: ["admin","institute","user"], default: "user" },
  instituteName: { type: String, trim: true },
  isActive:      { type: Boolean, default: true },
  lastLogin:     { type: Date },
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (pwd) { return require("bcryptjs").compare(pwd, this.password); };
userSchema.methods.toJSON = function () { const o = this.toObject(); delete o.password; return o; };

module.exports = mongoose.model("User", userSchema);
