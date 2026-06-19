const express = require('express');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

// Apply global admin role guards
router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

router.post('/stores', validateMiddleware('addStore'), adminController.addStore);
router.post('/users', validateMiddleware('addUser'), adminController.addUser);
router.get('/dashboard', adminController.getDashboardStats);
router.get('/stores', adminController.listStores);
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUserDetails);

module.exports = router;
