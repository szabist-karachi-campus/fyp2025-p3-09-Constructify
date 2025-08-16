import { defaultEmptyResponse } from '../config/defaultResponses.js';;

export const authorizeRoles = (...allowedRoles) => {
  let response = defaultEmptyResponse();
  return (req, res, next) => {
    if (!req.user?.role || !allowedRoles.includes(req.user.role)) {
      response.message = 'Unauthorized: You are not authorized to access this resource.';
      return res.status(403).json(response);
    }
    next();
  };
};