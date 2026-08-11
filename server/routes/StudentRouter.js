const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/StudentController");

router.get("/", authMiddleware, adminMiddleware, getStudents);
router.get("/:id", authMiddleware, adminMiddleware, getStudentById);
router.post("/", authMiddleware, adminMiddleware, addStudent);
router.put("/:id", authMiddleware, adminMiddleware, updateStudent);
router.delete("/:id", authMiddleware, adminMiddleware, deleteStudent);

module.exports = router;
