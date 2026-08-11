jest.mock("../models/user");

const bcrypt = require("bcryptjs");
const User = require("../models/user");
const createDefaultAdmin = require("../config/createAdmin");

describe("createDefaultAdmin", () => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    console.log.mockRestore();
  });

  it("does nothing when the admin already exists", async () => {
    User.findOne.mockResolvedValue({ _id: "admin" });

    await createDefaultAdmin();

    expect(User.findOne).toHaveBeenCalledWith({ email: "admin@danceacademy.com" });
    expect(User.create).not.toHaveBeenCalled();
  });

  it("creates the admin with a hashed password when missing", async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ _id: "admin" });

    await createDefaultAdmin();

    const created = User.create.mock.calls[0][0];
    expect(created).toMatchObject({
      username: "Administrator",
      email: "admin@danceacademy.com",
      mobile: "9999999999",
      role: "admin",
    });
    await expect(bcrypt.compare("admin123", created.password)).resolves.toBe(true);
  });

  it("swallows database errors instead of throwing", async () => {
    User.findOne.mockRejectedValue(new Error("db down"));

    await expect(createDefaultAdmin()).resolves.toBeUndefined();
    expect(User.create).not.toHaveBeenCalled();
  });
});
