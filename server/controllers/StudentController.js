const bcrypt = require("bcryptjs");
const User = require("../models/user");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

// ================= GET ALL STUDENTS =================

const getStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: "student" }).select("-password");

  res.status(200).json({
    success: true,
    count: students.length,
    students,
  });
});

// ================= ADD STUDENT =================

const addStudent = asyncHandler(async (req, res) => {
  const { username, email, mobile, password } = req.body;

  if (!username || !email || !mobile || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new ApiError(409, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const student = await User.create({
    username,
    email,
    mobile,
    password: hashedPassword,
    role: "student",
  });

  res.status(201).json({
    success: true,
    message: "Student Added Successfully",
    student: {
      _id: student._id,
      username: student.username,
      email: student.email,
      mobile: student.mobile,
      role: student.role,
    },
  });
});

// ================= GET STUDENT BY ID =================

const getStudentById = asyncHandler(async (req, res) => {
  const student = await User.findOne({
    _id: req.params.id,
    role: "student",
  }).select("-password");

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.status(200).json({
    success: true,
    student,
  });
});

// ================= UPDATE STUDENT =================

const updateStudent = asyncHandler(async (req, res) => {
  const student = await User.findOneAndUpdate(
    { _id: req.params.id, role: "student" },
    req.body,
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.status(200).json({
    success: true,
    message: "Student Updated Successfully",
    student,
  });
});

// ================= DELETE STUDENT =================

const deleteStudent = asyncHandler(async (req, res) => {
  const student = await User.findOneAndDelete({
    _id: req.params.id,
    role: "student",
  });

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  res.status(200).json({
    success: true,
    message: "Student Deleted Successfully",
  });
});

module.exports = {
  getStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
};
