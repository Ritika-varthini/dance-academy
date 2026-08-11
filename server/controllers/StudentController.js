const User = require("../models/user");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendError } = require("../utils/response");
const { findMissingFields } = require("../utils/validate");
const { hashPassword } = require("../utils/password");

// ================= GET ALL STUDENTS =================

const getStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: "student" }).select("-password");

  return sendSuccess(res, 200, {
    count: students.length,
    students,
  });
});

// ================= GET STUDENT BY ID =================

const getStudentById = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id).select("-password");

  if (!student) {
    return sendError(res, 404, "Student not found");
  }

  return sendSuccess(res, 200, { student });
});

// ================= ADD STUDENT =================

const addStudent = asyncHandler(async (req, res) => {
  const { username, email, mobile, password } = req.body;

  const missing = findMissingFields(req.body, [
    "username",
    "email",
    "mobile",
    "password",
  ]);

  if (missing.length) {
    return sendError(res, 400, "All fields are required");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendError(res, 400, "Email already exists");
  }

  const student = await User.create({
    username,
    email,
    mobile,
    password: await hashPassword(password),
    role: "student",
  });

  return sendSuccess(res, 201, {
    message: "Student Added Successfully",
    student,
  });
});

// ================= UPDATE STUDENT =================

const updateStudent = asyncHandler(async (req, res) => {
  const student = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });

  return sendSuccess(res, 200, {
    message: "Student Updated Successfully",
    student,
  });
});

// ================= DELETE STUDENT =================

const deleteStudent = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);

  return sendSuccess(res, 200, {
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
