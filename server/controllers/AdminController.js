const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check empty fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and Password are required",
      });
    }

    // Static Admin Credentials
    const ADMIN_EMAIL = "admin@danceacademy.com";
    const ADMIN_PASSWORD = "admin123";

    if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return res.status(401).json({
        success: false,
        message: "Invalid Admin Credentials",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Admin Login Successful",
      admin: {
        name: "Administrator",
        email: ADMIN_EMAIL,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  adminLogin,
};