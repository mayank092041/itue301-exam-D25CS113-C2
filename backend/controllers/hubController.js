
const Hub = require('../models/Hub');
const cache = require('../config/cache');

// GET ALL HUBS
const getHubs = async (req, res, next) => {
    try {
        // Check cache first
        const cachedHubs = cache.get('hubs');

        if (cachedHubs) {
            res.set('X-Cache', 'HIT');

            return res.status(200).json({
                message: 'Hubs fetched from cache',
                hubs: cachedHubs
            });
        }

        // If data is not in cache, get it from MongoDB
        const hubs = await Hub.find();

        // Store data in cache
        cache.set('hubs', hubs);

        res.set('X-Cache', 'MISS');

        res.status(200).json({
            message: 'Hubs fetched from database',
            hubs
        });

    } catch (error) {
        next(error);
    }
};


// TOGGLE HUB OPERATIONAL STATUS
const toggleHubStatus = async (req, res, next) => {
    try {
        const hub = await Hub.findById(req.params.id);

        if (!hub) {
            return res.status(404).json({
                message: 'Hub not found'
            });
        }

        // Toggle status
        hub.isOperational = !hub.isOperational;

        await hub.save();

        // Delete old cached data
        cache.del('hubs');

        res.status(200).json({
            message: 'Hub status updated successfully',
            hub
        });

    } catch (error) {
        next(error);
    }
};
const addHub = async (req, res, next) => {
    try {
        const { name, city, pincode, isOperational } = req.body;

        const hub = await Hub.create({
            name,
            city,
            pincode,
            isOperational: isOperational ?? true
        });

        // Clear cached hubs
        cache.del('hubs');

        res.status(201).json({
            message: 'Hub added successfully',
            hub
        });

    } catch (error) {
        next(error);
    }
};
module.exports = {
    getHubs,
    toggleHubStatus,
    addHub
};
