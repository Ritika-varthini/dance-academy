const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;
const MIN_PASSWORD_LENGTH = 8;

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// ================= GET ALL STUDENTS =================

const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password");

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (err) {
    console.error("getStudents failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= ADD STUDENT =================

const addStudent = async (req, res) => {
  try {
    const { username, email, mobile, password } = req.body;

    if (
      !isNonEmptyString(username) ||
      !isNonEmptyString(email) ||
      !isNonEmptyString(mobile) ||
      !isNonEmptyString(password)
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (!MOBILE_REGEX.test(mobile.trim())) {
      return res.status(400).json({
        success: false,
        message: "Mobile number must be 10 to 15 digits",
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await User.create({
      username: username.trim(),
      email: normalizedEmail,
      mobile: mobile.trim(),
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

  } catch (err) {
    console.error("addStudent failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= UPDATE STUDENT =================

const updateStudent = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const { username, email, mobile, password } = req.body;
    const updates = {};

    if (username !== undefined) {
      if (!isNonEmptyString(username)) {
        return res.status(400).json({
          success: false,
          message: "Invalid username",
        });
      }
      updates.username = username.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = isNonEmptyString(email)
        ? email.trim().toLowerCase()
        : "";
      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address",
        });
      }
      updates.email = normalizedEmail;
    }

    if (mobile !== undefined) {
      if (!isNonEmptyString(mobile) || !MOBILE_REGEX.test(mobile.trim())) {
        return res.status(400).json({
          success: false,
          message: "Mobile number must be 10 to 15 digits",
        });
      }
      updates.mobile = mobile.trim();
    }

    if (password !== undefined) {
      if (
        !isNonEmptyString(password) ||
        password.length < MIN_PASSWORD_LENGTH
      ) {
        return res.status(400).json({
          success: false,
          message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
        });
      }
      updates.password = await bcrypt.hash(password, 12);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: "student" },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student Updated Successfully",
      student,
    });

  } catch (err) {
    console.error("updateStudent failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= DELETE STUDENT =================

const deleteStudent = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const student = await User.findOneAndDelete({
      _id: req.params.id,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student Deleted Successfully",
    });

  } catch (err) {
    console.error("deleteStudent failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// ================= GET STUDENT BY ID =================

const getStudentById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid student id",
      });
    }

    const student = await User.findOne({
      _id: req.params.id,
      role: "student",
    }).select("-password");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      student,
    });

  } catch (err) {
    console.error("getStudentById failed:", err);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
};
