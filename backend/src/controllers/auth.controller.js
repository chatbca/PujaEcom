const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user.id);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: { user },
  });
};

class AuthController {
  signup = async (req, res, next) => {
    try {
      const { name, email, phone, password, role } = req.body;

      // Check if user already exists
      if (email) {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
          return next(new AppError('Email address already registered', 400));
        }
      }

      if (phone) {
        const existingUser = await prisma.user.findUnique({ where: { phone } });
        if (existingUser) {
          return next(new AppError('Phone number already registered', 400));
        }
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          password: hashedPassword,
          role,
        },
      });

      sendTokenResponse(user, 201, res);
    } catch (error) {
      next(error);
    }
  };

  login = async (req, res, next) => {
    try {
      const { email, phone, password } = req.body;

      let user;
      if (email) {
        user = await prisma.user.findUnique({ where: { email } });
      } else if (phone) {
        user = await prisma.user.findUnique({ where: { phone } });
      }

      if (!user) {
        return next(new AppError('Invalid email/phone or password', 401));
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return next(new AppError('Invalid email/phone or password', 401));
      }

      sendTokenResponse(user, 200, res);
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req, res, next) => {
    try {
      // req.user was set by protect middleware
      res.status(200).json({
        status: 'success',
        data: { user: req.user },
      });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AuthController();
