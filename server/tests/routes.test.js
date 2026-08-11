jest.mock("../models/user");
jest.mock("../controllers/UserController", () => ({
  createUser: jest.fn((req, res) => res.status(201).json({ handler: "createUser" })),
  loginUser: jest.fn((req, res) => res.status(200).json({ handler: "loginUser" })),
}));
jest.mock("../controllers/StudentController", () => ({
  getStudents: jest.fn((req, res) => res.json({ handler: "getStudents" })),
  getStudentById: jest.fn((req, res) =>
    res.json({ handler: "getStudentById", id: req.params.id })
  ),
  addStudent: jest.fn((req, res) => res.status(201).json({ handler: "addStudent" })),
  updateStudent: jest.fn((req, res) => res.json({ handler: "updateStudent" })),
  deleteStudent: jest.fn((req, res) => res.json({ handler: "deleteStudent" })),
}));

const express = require("express");
const jwt = require("jsonwebtoken");
const request = require("supertest");

const SECRET = "test-secret";
process.env.JWT_SECRET = SECRET;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use("/api/users", require("../routes/UserRouter"));
  app.use("/api/admin", require("../routes/AdminRouter"));
  app.use("/api/students", require("../routes/StudentRouter"));
  return app;
};

const tokenFor = (role) => jwt.sign({ id: "u1", role }, SECRET);

let app;

beforeAll(() => {
  app = buildApp();
});

describe("UserRouter", () => {
  it("exposes register and login without a token", async () => {
    await request(app).post("/api/users/register").send({}).expect(201);
    await request(app).post("/api/users/login").send({}).expect(200);
  });

  it("protects /profile", async () => {
    await request(app).get("/api/users/profile").expect(401);

    const res = await request(app)
      .get("/api/users/profile")
      .set("Authorization", `Bearer ${tokenFor("student")}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.user).toMatchObject({ id: "u1", role: "student" });
  });
});

describe("AdminRouter", () => {
  it("requires a token", async () => {
    await request(app).get("/api/admin/dashboard").expect(401);
  });

  it("rejects a student token", async () => {
    const res = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${tokenFor("student")}`)
      .expect(403);

    expect(res.body.message).toBe("Admin Access Only");
  });

  it("serves the dashboard to an admin", async () => {
    const res = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${tokenFor("admin")}`)
      .expect(200);

    expect(res.body.message).toBe("Welcome Admin Dashboard");
    expect(res.body.admin).toMatchObject({ id: "u1", role: "admin" });
  });
});

describe("StudentRouter", () => {
  const admin = () => `Bearer ${tokenFor("admin")}`;

  it("requires an admin token on every route", async () => {
    const student = `Bearer ${tokenFor("student")}`;

    await request(app).get("/api/students").expect(401);
    await request(app).get("/api/students").set("Authorization", student).expect(403);
    await request(app).get("/api/students/u1").set("Authorization", student).expect(403);
    await request(app).post("/api/students").set("Authorization", student).expect(403);
    await request(app).put("/api/students/u1").set("Authorization", student).expect(403);
    await request(app)
      .delete("/api/students/u1")
      .set("Authorization", student)
      .expect(403);
  });

  it("wires each verb to its controller", async () => {
    const list = await request(app)
      .get("/api/students")
      .set("Authorization", admin())
      .expect(200);
    expect(list.body.handler).toBe("getStudents");

    const one = await request(app)
      .get("/api/students/u1")
      .set("Authorization", admin())
      .expect(200);
    expect(one.body).toEqual({ handler: "getStudentById", id: "u1" });

    const created = await request(app)
      .post("/api/students")
      .set("Authorization", admin())
      .send({})
      .expect(201);
    expect(created.body.handler).toBe("addStudent");

    const updated = await request(app)
      .put("/api/students/u1")
      .set("Authorization", admin())
      .send({})
      .expect(200);
    expect(updated.body.handler).toBe("updateStudent");

    const deleted = await request(app)
      .delete("/api/students/u1")
      .set("Authorization", admin())
      .expect(200);
    expect(deleted.body.handler).toBe("deleteStudent");
  });
});
