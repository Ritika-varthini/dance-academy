jest.mock("../models/user");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { createUser, loginUser } = require("../controllers/UserController");
const { mockReq, mockRes } = require("./helpers");

const validRegistration = {
  username: "Asha",
  email: "asha@example.com",
  mobile: "9876543210",
  password: "secret123",
  confirmpassword: "secret123",
};

describe("createUser", () => {
  it("rejects a request that is missing fields", async () => {
    const res = mockRes();

    await createUser(mockReq({ body: { email: "asha@example.com" } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "All fields are required",
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("rejects mismatched passwords", async () => {
    const res = mockRes();

    await createUser(
      mockReq({ body: { ...validRegistration, confirmpassword: "other" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Passwords do not match",
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("rejects an email that is already registered", async () => {
    User.findOne.mockResolvedValue({ _id: "existing" });
    const res = mockRes();

    await createUser(mockReq({ body: validRegistration }), res);

    expect(User.findOne).toHaveBeenCalledWith({ email: validRegistration.email });
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "User already exists",
    });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("creates a student with a hashed password and hides it in the response", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (doc) => ({ _id: "u1", ...doc }));
    const res = mockRes();

    await createUser(mockReq({ body: validRegistration }), res);

    const created = User.create.mock.calls[0][0];
    expect(created.role).toBe("student");
    expect(created.password).not.toBe(validRegistration.password);
    await expect(
      bcrypt.compare(validRegistration.password, created.password)
    ).resolves.toBe(true);

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Registration Successful",
      user: {
        _id: "u1",
        username: validRegistration.username,
        email: validRegistration.email,
        mobile: validRegistration.mobile,
        role: "student",
      },
    });
  });

  it("returns 500 when the database fails", async () => {
    User.findOne.mockRejectedValue(new Error("db down"));
    const res = mockRes();

    await createUser(mockReq({ body: validRegistration }), res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "db down",
    });
  });
});

describe("loginUser", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  afterAll(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  const storedUser = async (password = "secret123") => ({
    _id: "u1",
    username: "Asha",
    email: "asha@example.com",
    mobile: "9876543210",
    role: "student",
    password: await bcrypt.hash(password, 10),
  });

  it("requires email and password", async () => {
    const res = mockRes();

    await loginUser(mockReq({ body: { email: "asha@example.com" } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Email and Password are required",
    });
  });

  it("returns 401 for an unknown email", async () => {
    User.findOne.mockResolvedValue(null);
    const res = mockRes();

    await loginUser(
      mockReq({ body: { email: "nobody@example.com", password: "secret123" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid Email or Password",
    });
  });

  it("returns 401 and issues no token for a wrong password", async () => {
    User.findOne.mockResolvedValue(await storedUser());
    const res = mockRes();

    await loginUser(
      mockReq({ body: { email: "asha@example.com", password: "wrong-pass" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid Email or Password",
    });
    expect(res.json.mock.calls[0][0].token).toBeUndefined();
  });

  it("returns a JWT carrying the user id and role on success", async () => {
    User.findOne.mockResolvedValue(await storedUser());
    const res = mockRes();

    await loginUser(
      mockReq({ body: { email: "asha@example.com", password: "secret123" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    const payload = res.json.mock.calls[0][0];
    expect(payload.success).toBe(true);
    expect(payload.user).toEqual({
      _id: "u1",
      username: "Asha",
      email: "asha@example.com",
      mobile: "9876543210",
      role: "student",
    });
    const decoded = jwt.verify(payload.token, "test-secret");
    expect(decoded).toMatchObject({ id: "u1", role: "student" });
    expect(decoded.exp - decoded.iat).toBe(7 * 24 * 60 * 60);
  });

  it("returns 500 when the lookup throws", async () => {
    User.findOne.mockRejectedValue(new Error("db down"));
    const res = mockRes();

    await loginUser(
      mockReq({ body: { email: "asha@example.com", password: "secret123" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "db down",
    });
  });
});
