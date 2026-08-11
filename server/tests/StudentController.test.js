jest.mock("../models/user");

const bcrypt = require("bcryptjs");
const User = require("../models/user");
const {
  getStudents,
  getStudentById,
  addStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/StudentController");
const { mockReq, mockRes } = require("./helpers");

const newStudent = {
  username: "Asha",
  email: "asha@example.com",
  mobile: "9876543210",
  password: "secret123",
};

describe("getStudents", () => {
  it("returns only students without their password hashes", async () => {
    const students = [{ _id: "u1" }, { _id: "u2" }];
    const select = jest.fn().mockResolvedValue(students);
    User.find.mockReturnValue({ select });
    const res = mockRes();

    await getStudents(mockReq(), res);

    expect(User.find).toHaveBeenCalledWith({ role: "student" });
    expect(select).toHaveBeenCalledWith("-password");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      count: 2,
      students,
    });
  });

  it("returns 500 when the query fails", async () => {
    User.find.mockReturnValue({ select: jest.fn().mockRejectedValue(new Error("db down")) });
    const res = mockRes();

    await getStudents(mockReq(), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: "db down" });
  });
});

describe("getStudentById", () => {
  it("returns the student when found", async () => {
    const student = { _id: "u1", username: "Asha" };
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(student) });
    const res = mockRes();

    await getStudentById(mockReq({ params: { id: "u1" } }), res);

    expect(User.findById).toHaveBeenCalledWith("u1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true, student });
  });

  it("returns 404 when the student does not exist", async () => {
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    const res = mockRes();

    await getStudentById(mockReq({ params: { id: "missing" } }), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Student not found",
    });
  });

  it("returns 500 on an invalid id", async () => {
    User.findById.mockReturnValue({
      select: jest.fn().mockRejectedValue(new Error("Cast to ObjectId failed")),
    });
    const res = mockRes();

    await getStudentById(mockReq({ params: { id: "not-an-id" } }), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Cast to ObjectId failed",
    });
  });
});

describe("addStudent", () => {
  it("rejects a request that is missing fields", async () => {
    const res = mockRes();

    await addStudent(mockReq({ body: { username: "Asha" } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "All fields are required",
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("rejects a duplicate email", async () => {
    User.findOne.mockResolvedValue({ _id: "existing" });
    const res = mockRes();

    await addStudent(mockReq({ body: newStudent }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Email already exists",
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("stores the student with a hashed password", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (doc) => ({ _id: "u1", ...doc }));
    const res = mockRes();

    await addStudent(mockReq({ body: newStudent }), res);

    const created = User.create.mock.calls[0][0];
    expect(created.role).toBe("student");
    await expect(bcrypt.compare(newStudent.password, created.password)).resolves.toBe(
      true
    );
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Student Added Successfully",
      student: { _id: "u1", ...created },
    });
  });

  it("returns 500 when creation fails", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockRejectedValue(new Error("validation failed"));
    const res = mockRes();

    await addStudent(mockReq({ body: newStudent }), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "validation failed",
    });
  });
});

describe("updateStudent", () => {
  it("updates the student and returns the new document", async () => {
    const updated = { _id: "u1", username: "Asha Rao" };
    User.findByIdAndUpdate.mockResolvedValue(updated);
    const res = mockRes();

    await updateStudent(
      mockReq({ params: { id: "u1" }, body: { username: "Asha Rao" } }),
      res
    );

    expect(User.findByIdAndUpdate).toHaveBeenCalledWith(
      "u1",
      { username: "Asha Rao" },
      { new: true }
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Student Updated Successfully",
      student: updated,
    });
  });

  it("returns 500 when the update fails", async () => {
    User.findByIdAndUpdate.mockRejectedValue(new Error("db down"));
    const res = mockRes();

    await updateStudent(mockReq({ params: { id: "u1" }, body: {} }), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: "db down" });
  });
});

describe("deleteStudent", () => {
  it("deletes the student by id", async () => {
    User.findByIdAndDelete.mockResolvedValue({ _id: "u1" });
    const res = mockRes();

    await deleteStudent(mockReq({ params: { id: "u1" } }), res);

    expect(User.findByIdAndDelete).toHaveBeenCalledWith("u1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Student Deleted Successfully",
    });
  });

  it("returns 500 when the delete fails", async () => {
    User.findByIdAndDelete.mockRejectedValue(new Error("db down"));
    const res = mockRes();

    await deleteStudent(mockReq({ params: { id: "u1" } }), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ success: false, message: "db down" });
  });
});
