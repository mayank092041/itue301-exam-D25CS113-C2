
const express = require('express');
const router = express.Router();

const {
    bookParcel,
    getMyParcels,
    getAllParcels,
    cancelParcel,
    updateParcelStatus
} = require('../controllers/parcelController');

const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

router.use(authGuard);

router.post('/', authorize('customer'), validateParcel, bookParcel);

router.get('/my', authorize('customer'), getMyParcels);

router.get('/', authorize('agent'), getAllParcels);

router.patch('/:id/cancel', authorize('customer'), cancelParcel);

router.patch('/:id/status', authorize('agent'), updateParcelStatus);
router.get('/', authorize('agent'), getAllParcels);

module.exports = router;
