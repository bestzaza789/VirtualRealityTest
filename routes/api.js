const express = require('express');
const router = express.Router();

const { getAllAds, createAd } = require('../controllers/AdController');
const { internalTransfer } = require('../controllers/TransferController');

// ─── Ad Routes ───────────────────────────────────────────
router.get('/ads', getAllAds);          // GET  /api/ads
router.post('/ads', createAd);         // POST /api/ads

// ─── Transfer Routes ────────────────────────────────────
router.post('/transfers/internal', internalTransfer); // POST /api/transfers/internal

module.exports = router;
