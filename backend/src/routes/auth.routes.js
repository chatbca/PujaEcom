const express = require('express');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');
const { signupSchema, loginSchema } = require('../validators/auth.validator');

const router = express.Router();

router.post('/signup', validate({ body: signupSchema }), authController.signup);
router.post('/login', validate({ body: loginSchema }), authController.login);
router.get('/me', protect, authController.getMe);

module.exports = router;
