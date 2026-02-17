const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  login,
  addHospital,
  updateHospital,
  getAnalytics,
} = require('../controllers/adminController');

router.post('/login', login);

router.use(authMiddleware);

router.post('/hospitals', addHospital);
router.put('/hospitals/:id', updateHospital);
router.get('/analytics', getAnalytics);

module.exports = router;
