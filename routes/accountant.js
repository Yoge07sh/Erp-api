const express = require("express");
const multer = require("multer");

const router = express.Router();

const accountantController = require("../controllers/feeDuesController");
const authMiddleware = require("../middleware/authMiddleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(xlsx|xls)$/i.test(file.originalname);

    if (!allowed) {
      return cb(new Error("Only Excel files are allowed"));
    }

    cb(null, true);
  },
});

router.post("/upload", authMiddleware, upload.single("file"), (req, res) => {
  accountantController.uploadFeeDues(req, res);
});

module.exports = router;
