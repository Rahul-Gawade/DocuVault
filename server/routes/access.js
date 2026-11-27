const router = require('express').Router();
const { getAccessDocument, signDocument } = require('../controllers/accessController');
const { signLimiter } = require('../middleware/rateLimiter');
const { auth, optionalAuth } = require('../middleware/auth');

// Access endpoints
router.get('/:token', optionalAuth, getAccessDocument);
router.post('/:token/sign', auth, signLimiter, signDocument);

module.exports = router;
