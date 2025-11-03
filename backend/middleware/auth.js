const jwt = require('jsonwebtoken');
const config = require('../config');
const database = require('../database/database');

const { User } = database;

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Get user details from database
    const user = await User.findOne({ _id: decoded.userId, is_active: true })
      .select('_id username email role full_name is_active')
      .lean();

    if (!user) {
      return res.status(401).json({ error: 'Invalid token or user not found' });
    }

    req.user = { ...user, id: user._id };
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requireRole
};
