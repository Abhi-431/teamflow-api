import { ApiError } from "../utility/ApiError.js";

export const authorizeRoles = (...allowed) => (req, res, next) => {
  if (!req.user || !allowed.includes(req.user.role)) {
    throw new ApiError(403, "You are not allowed to do this.");
  }
  next();
};