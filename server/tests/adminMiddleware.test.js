const adminMiddleware = require("../middleware/adminMiddleware");
const { mockReq, mockRes } = require("./helpers");

describe("adminMiddleware", () => {
  it("blocks a student with 403", () => {
    const res = mockRes();
    const next = jest.fn();

    adminMiddleware(mockReq({ user: { id: "u1", role: "student" } }), res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Admin Access Only",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("lets an admin through", () => {
    const res = mockRes();
    const next = jest.fn();

    adminMiddleware(mockReq({ user: { id: "u1", role: "admin" } }), res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });
});
