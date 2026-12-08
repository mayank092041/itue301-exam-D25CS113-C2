
const express = require('express');

const router = express.Router();

const {
    getHubs,
    toggleHubStatus
} = require('../controllers/hubController');

const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

// Public route
router.get('/', getHubs);

// Only agents can update hub status
router.patch(
    '/:id',
    authGuard,
    authorize('agent'),
    toggleHubStatus
);

module.exports = router;
