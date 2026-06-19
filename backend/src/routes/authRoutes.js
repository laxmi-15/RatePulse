const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateMiddleware('register'), authController.register);
router.post('/login', validateMiddleware('login'), authController.login);
router.get('/me', authMiddleware, authController.getProfile);
router.put('/change-password', authMiddleware, validateMiddleware('changePassword'), authController.changePassword);

module.exports = router;
