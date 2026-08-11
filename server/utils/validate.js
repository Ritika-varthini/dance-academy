// Returns the names of the fields that are missing or empty in `body`.
const findMissingFields = (body, fields) =>
  fields.filter((field) => !body[field]);

module.exports = {
  findMissingFields,
};
