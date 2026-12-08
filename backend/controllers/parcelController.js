
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const parcelEmitter = require('../events/parcelEmitter');

// Generate a tracking ID
const generateTrackingId = () => {
    return 'SP' + Date.now() + Math.floor(Math.random() * 1000);
};

// BOOK PARCEL
const bookParcel = async (req, res, next) => {
    try {
        const {
            originHubId,
            destinationCity,
            weightKg,
            serviceType
        } = req.body;

        // Check whether the selected hub exists
        const hub = await Hub.findById(originHubId);

        if (!hub) {
            return res.status(404).json({
                message: 'Origin hub not found'
            });
        }

        if (!hub.isOperational) {
            return res.status(400).json({
                message: 'Selected hub is not operational'
            });
        }

        // Calculate parcel charge
        let charge = 50 + (20 * weightKg);

        if (serviceType === 'express') {
            charge = charge * 1.5;
        }

        charge = Math.round(charge);

        // Create parcel
        const parcel = await Parcel.create({
            trackingId: generateTrackingId(),
            customerId: req.user.id,
            originHubId,
            destinationCity,
            weightKg,
            serviceType,
            charge,
            status: 'booked'
        });

        // Trigger background notification
        parcelEmitter.emit('parcel-booked', parcel);

        // Send response immediately without waiting for notification
        res.status(201).json({
            message: 'Parcel booked successfully',
            parcel
        });

    } catch (error) {
        next(error);
    }
};


// GET MY PARCELS
const getMyParcels = async (req, res, next) => {
    try {
        const parcels = await Parcel.find({
            customerId: req.user.id
        })
            .populate('originHubId', 'name city pincode')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: parcels.length,
            parcels
        });

    } catch (error) {
        next(error);
    }
};


// CANCEL PARCEL
const cancelParcel = async (req, res, next) => {
    try {
        const parcel = await Parcel.findById(req.params.id);

        if (!parcel) {
            return res.status(404).json({
                message: 'Parcel not found'
            });
        }

        // Check parcel ownership
        if (parcel.customerId.toString() !== req.user.id) {
            return res.status(403).json({
                message: 'You cannot cancel another customer parcel'
            });
        }

        // Only booked parcels can be cancelled
        if (parcel.status !== 'booked') {
            return res.status(400).json({
                message: 'Only booked parcels can be cancelled'
            });
        }

        parcel.status = 'cancelled';

        await parcel.save();

        res.status(200).json({
            message: 'Parcel cancelled successfully',
            parcel
        });

    } catch (error) {
        next(error);
    }
};


// UPDATE PARCEL STATUS (AGENT)
const updateParcelStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        const allowedStatus = [
            'booked',
            'in-transit',
            'out-for-delivery',
            'delivered',
            'cancelled'
        ];

        if (!allowedStatus.includes(status)) {
            return res.status(400).json({
                message: 'Invalid parcel status'
            });
        }

        const parcel = await Parcel.findById(req.params.id);

        if (!parcel) {
            return res.status(404).json({
                message: 'Parcel not found'
            });
        }

        parcel.status = status;

        await parcel.save();

        res.status(200).json({
            message: 'Parcel status updated successfully',
            parcel
        });

    } catch (error) {
        next(error);
    }
};
const getAllParcels = async (req, res, next) => {
    try {
        const parcels = await Parcel.find()
            .populate('customerId', 'name email phone')
            .populate('originHubId', 'name city pincode')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: parcels.length,
            parcels
        });

    } catch (error) {
        next(error);
    }
};

// Export functions
module.exports = {
    bookParcel,
    getMyParcels,
    getAllParcels,
    cancelParcel,
    updateParcelStatus
};
