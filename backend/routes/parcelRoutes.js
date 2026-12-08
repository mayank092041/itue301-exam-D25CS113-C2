
const express = require('express');

const router = express.Router();

const {
    bookParcel,
    getMyParcels,
    cancelParcel,
    updateParcelStatus
} = require('../controllers/parcelController');

const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

// All parcel routes require login
router.use(authGuard);

// Customer routes
router.post(
    '/',
    authorize('customer'),
    validateParcel,
    bookParcel
);

router.get(
    '/my',
    authorize('customer'),
    getMyParcels
);

router.patch(
    '/:id/cancel',
    authorize('customer'),
    cancelParcel
);

// Agent route
router.patch(
    '/:id/status',
    authorize('agent'),
    updateParcelStatus
);

module.exports = router;
