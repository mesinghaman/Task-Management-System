const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Protect routes - verify JWT token and attach role from token payload
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // No token provided
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token, get user id and role from token payload
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'your_jwt_secret_key'
      );

      // Attach minimal user info from token payload
      req.user = {
        id: decoded.id,
        role: decoded.role
      };

      // Fetch full user info from DB (optional: used for extra checks, like isActive)
      const dbUser = await User.findById(decoded.id);

      if (!dbUser) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!dbUser.isActive) {
        return res.status(401).json({
          success: false,
          message: 'User account is deactivated'
        });
      }

      // Attach full user object for further use if needed
      req.user = {
        id: dbUser._id,
        username: dbUser.username,
        email: dbUser.email,
        role: dbUser.role,
        isActive: dbUser.isActive
      };

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or expired'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Grant access to specific roles (use for manager-only or employee-only endpoints)
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};
