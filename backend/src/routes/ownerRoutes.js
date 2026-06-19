const express = require('express');
const ownerController = require('../controllers/ownerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(['STORE_OWNER']));

router.get('/stats', ownerController.getStoreStats);
router.get('/ratings', ownerController.getUsersWhoRatedStore);

module.exports = router;
