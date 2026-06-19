const express = require('express');
const storeController = require('../controllers/storeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Only normal users can search stores in their dashboard
router.use(authMiddleware);
router.use(roleMiddleware(['USER']));

router.get('/', storeController.listStores);

module.exports = router;
