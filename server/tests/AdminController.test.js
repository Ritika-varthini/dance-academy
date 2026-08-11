const { adminLogin } = require("../controllers/AdminController");
const { mockReq, mockRes } = require("./helpers");

describe("adminLogin", () => {
  it("requires email and password", async () => {
    const res = mockRes();

    await adminLogin(mockReq({ body: { email: "admin@danceacademy.com" } }), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Email and Password are required",
    });
  });

  it("rejects a wrong password", async () => {
    const res = mockRes();

    await adminLogin(
      mockReq({ body: { email: "admin@danceacademy.com", password: "nope" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid Admin Credentials",
    });
  });

  it("rejects an unknown email", async () => {
    const res = mockRes();

    await adminLogin(
      mockReq({ body: { email: "someone@example.com", password: "admin123" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid Admin Credentials",
    });
  });

  it("accepts the configured admin credentials", async () => {
    const res = mockRes();

    await adminLogin(
      mockReq({ body: { email: "admin@danceacademy.com", password: "admin123" } }),
      res
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Admin Login Successful",
      admin: { name: "Administrator", email: "admin@danceacademy.com" },
    });
  });

  it("returns 500 when the body is missing", async () => {
    const res = mockRes();

    await adminLogin({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });
});
