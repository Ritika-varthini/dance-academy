const User = require("../models/user");

const validUser = {
  username: "Asha",
  email: "asha@example.com",
  mobile: "9876543210",
  password: "hashed-password",
};

describe("User model", () => {
  it("validates a complete document", () => {
    expect(new User(validUser).validateSync()).toBeUndefined();
  });

  it("defaults the role to student", () => {
    expect(new User(validUser).role).toBe("student");
  });

  it("requires username, email, mobile and password", () => {
    const errors = new User({}).validateSync().errors;

    expect(Object.keys(errors).sort()).toEqual([
      "email",
      "mobile",
      "password",
      "username",
    ]);
  });

  it("rejects a role outside the enum", () => {
    const errors = new User({ ...validUser, role: "teacher" }).validateSync().errors;

    expect(errors.role).toBeDefined();
  });

  it("accepts the admin role", () => {
    expect(new User({ ...validUser, role: "admin" }).validateSync()).toBeUndefined();
  });

  it("declares email and mobile as unique", () => {
    expect(User.schema.path("email").options.unique).toBe(true);
    expect(User.schema.path("mobile").options.unique).toBe(true);
  });
});
