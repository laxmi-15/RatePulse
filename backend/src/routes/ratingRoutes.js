const express = require('express');
const ratingController = require('../controllers/ratingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(['USER']));

router.post('/stores/:storeId', validateMiddleware('rating'), ratingController.submitOrModifyRating);

module.exports = router;
