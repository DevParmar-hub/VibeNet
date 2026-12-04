const AppError = require("./AppError");
const { isObjectId } = require("./ids");

exports.parsePage = (query) => {
  let limit = Number.parseInt(query.limit, 10);
  if (!Number.isInteger(limit) || limit < 1) limit = 20;
  limit = Math.min(limit, 50);
  const { cursor } = query;
  if (cursor !== undefined && !isObjectId(cursor)) throw new AppError(400, "Invalid cursor");
  return { limit, cursor };
};