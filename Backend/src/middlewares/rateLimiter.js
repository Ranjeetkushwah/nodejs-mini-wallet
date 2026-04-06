const rateLimit = require("express-rate-limit");

const globalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, 
  max: 100, 
  message: "Too many requests, please try again later",
});


const strictLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 5, 
  message: "Too many sensitive requests, slow down",
});

module.exports = { globalLimiter, strictLimiter };