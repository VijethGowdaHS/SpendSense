const express = require('express');
const {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
} = require('../controllers/subscriptionController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.route('/').get(getSubscriptions).post(createSubscription);
router.route('/:id').put(updateSubscription).delete(deleteSubscription);

module.exports = router;
