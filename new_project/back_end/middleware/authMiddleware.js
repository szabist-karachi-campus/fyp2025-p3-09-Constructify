import jwt from 'jsonwebtoken';
import { defaultEmptyResponse } from '../config/defaultResponses.js';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  let response = defaultEmptyResponse();

  if (!token) {
    response.message = 'No token provided';
    return res.status(401).json(response);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    response.message = 'Invalid or expired token';
    return res.status(403).json(response);
  }
};
