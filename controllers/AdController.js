const { Ad, User, Currency } = require('../models');

// GET /api/ads — Fetch all ads with User + Currency info
const getAllAds = async (req, res) => {
    try {
        const ads = await Ad.findAll({
            include: [
                { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
                { model: Currency, as: 'currency', attributes: ['id', 'code', 'name', 'type'] },
            ],
            order: [['createdAt', 'DESC']],
        });

        return res.json({
            success: true,
            count: ads.length,
            data: ads,
        });
    } catch (error) {
        console.error('getAllAds error:', error);
        return res.status(500).json({ success: false, message: 'Failed to fetch ads', error: error.message });
    }
};

// POST /api/ads — Create a new buy/sell ad
const createAd = async (req, res) => {
    try {
        const { userId, currencyId, type, price, amount } = req.body;

        // Validate required fields
        if (!userId || !currencyId || !type || !price || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: userId, currencyId, type, price, amount',
            });
        }

        // Validate type enum
        if (!['buy', 'sell'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "type must be 'buy' or 'sell'",
            });
        }

        // Verify user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Verify currency exists
        const currency = await Currency.findByPk(currencyId);
        if (!currency) {
            return res.status(404).json({ success: false, message: 'Currency not found' });
        }

        const ad = await Ad.create({
            userId,
            currencyId,
            type,
            price,
            amount,
            status: 'active',
        });

        // Re-fetch with associations
        const adWithIncludes = await Ad.findByPk(ad.id, {
            include: [
                { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
                { model: Currency, as: 'currency', attributes: ['id', 'code', 'name', 'type'] },
            ],
        });

        return res.status(201).json({
            success: true,
            message: 'Ad created successfully',
            data: adWithIncludes,
        });
    } catch (error) {
        console.error('createAd error:', error);
        return res.status(500).json({ success: false, message: 'Failed to create ad', error: error.message });
    }
};

module.exports = { getAllAds, createAd };
