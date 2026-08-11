const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");
const { mockReq, mockRes } = require("./helpers");

const SECRET = "test-secret";

describe("authMiddleware", () => {
  const originalSecret = process.env.JWT_SECRET;

  beforeAll(() => {
    process.env.JWT_SECRET = SECRET;
  });

  afterAll(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  it("rejects a request without an Authorization header", () => {
    const res = mockRes();
    const next = jest.fn();

    authMiddleware(mockReq(), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Access Denied. No Token Provided.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a malformed token", () => {
    const res = mockRes();
    const next = jest.fn();

    authMiddleware(
      mockReq({ headers: { authorization: "Bearer not-a-token" } }),
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid or Expired Token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects a token signed with a different secret", () => {
    const token = jwt.sign({ id: "u1", role: "student" }, "other-secret");
    const res = mockRes();
    const next = jest.fn();

    authMiddleware(
      mockReq({ headers: { authorization: `Bearer ${token}` } }),
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects an expired token", () => {
    const token = jwt.sign({ id: "u1", role: "student" }, SECRET, {
      expiresIn: "-1s",
    });
    const res = mockRes();
    const next = jest.fn();

    authMiddleware(
      mockReq({ headers: { authorization: `Bearer ${token}` } }),
      res,
      next
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid or Expired Token",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches the decoded payload to req.user and calls next", () => {
    const token = jwt.sign({ id: "u1", role: "admin" }, SECRET);
    const req = mockReq({ headers: { authorization: `Bearer ${token}` } });
    const res = mockRes();
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(req.user).toMatchObject({ id: "u1", role: "admin" });
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});
