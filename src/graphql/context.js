const { PubSub } = require('graphql-subscriptions');
const { User } = require('../models');

const createContext = async ({ req, res }) => {
  let user;

  // Extract user from JWT token if present
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.substring(7);
      const jwt = require('jsonwebtoken');
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      
      user = await User.findByPk(payload.id);
    } catch (error) {
      // Token is invalid, but we don't throw here to allow public queries
      console.warn('Invalid JWT token:', error.message);
    }
  }

  return {
    req,
    res,
    user,
    pubsub: new PubSub(),
  };
};

module.exports = { createContext };
