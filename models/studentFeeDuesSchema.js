const mongoose = require("mongoose");

const studentFeeDuesSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "student",
      required: true,
      unique: true,
    },

    fileNumber: {
      type: String,
      uppercase: true,
      trim: true,
      required: true,
    },

    rollNumber: {
      type: String,
      uppercase: true,
      trim: true,
      required: true,
    },

    feeDues: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    session: {
      type: String,
      trim: true,
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("StudentFeeDues", studentFeeDuesSchema);
