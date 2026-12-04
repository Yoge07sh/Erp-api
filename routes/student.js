const express = require("express");
const router = express.Router();
const multer = require("multer");
const bodyParser = require("body-parser");
const StudentController = require("../controllers/StudentController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(bodyParser.json());
router.use(bodyParser.urlencoded({ extended: false }));

// ✅ Use memory storage so req.file.buffer works directly with xlsx
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// ✅ Get dropdown data
router.get("/courses/for/student", (req, res) => {
  StudentController.getCourseForStudent(req, res);
});

router.get("/branches/for/student", (req, res) => {
  StudentController.getBranchForStudent(req, res);
});

// ✅ Add single student with image
router.post("/add/student", upload.single("file"), (req, res) => {
  StudentController.addStudent(req, res);
});

// ✅ Bulk student upload (Excel/CSV)
router.post("/students/upload", upload.single("bulkFile"), (req, res) => {
  StudentController.bulkUploadStudents(req, res);
});

// ✅ CRUD routes
router.get("/students", (req, res) => StudentController.getStudents(req, res));
router.delete("/delete/student/:id", authMiddleware, (req, res) =>
  StudentController.deleteStudent(req, res),
);
router.get("/student/:id", (req, res) =>
  StudentController.getStudent(req, res),
);
router.put("/edit/student/:id", upload.single("studentImage"), (req, res) => {
  StudentController.editStudent(req, res);
});

router.get("/students/export", authMiddleware, (req, res) =>
  StudentController.exportStudents(req, res),
);

router.post("/students/promote", authMiddleware, (req, res) =>
  StudentController.promoteStudents(req, res),
);

router.get("/student/academic/history", authMiddleware, (req, res) => {
  StudentController.getAcademicHistory(req, res);
});

router.get("/my-profile", authMiddleware, (req, res) => {
  StudentController.getMyStudentProfile(req, res);
});
router.put("/my-profile", authMiddleware, (req, res) => {
  StudentController.updateMyStudentProfile(req, res);
});

router.get("/my-dues", authMiddleware, (req, res) => {
  StudentController.getMyFeeDues(req, res);
});
module.exports = router;
