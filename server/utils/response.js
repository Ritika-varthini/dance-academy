const sendSuccess = (res, status, payload = {}) =>
  res.status(status).json({ success: true, ...payload });

const sendError = (res, status, message) =>
  res.status(status).json({ success: false, message });

module.exports = {
  sendSuccess,
  sendError,
};
