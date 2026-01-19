const jwt = require('jsonwebtoken');
const { jwtSecret, jwtAccessExpiration, jwtRefreshExpiration } = require('../config/env');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: jwtAccessExpiration,
  });

  const refreshToken = jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: jwtRefreshExpiration,
  });

  return { accessToken, refreshToken };
};

const verifyToken = (token) => {
  return jwt.verify(token, jwtSecret);
};

module.exports = {
  generateTokens,
  verifyToken,
};
