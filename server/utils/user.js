// Public representation of a user, without the password hash.
const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  mobile: user.mobile,
  role: user.role,
});

module.exports = {
  publicUser,
};
