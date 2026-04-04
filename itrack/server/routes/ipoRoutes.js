const express = require('express');
const router = express.Router();
const Ipo = require('../models/Ipo');

// GET /api/ipos
router.get('/', async (req, res) => {
  try {
    const ipos = await Ipo.find();
    res.json(ipos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ipos/open
router.get('/open', async (req, res) => {
  try {
    const ipos = await Ipo.find({ status: 'open' });
    res.json(ipos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ipos/listed
router.get('/listed', async (req, res) => {
  try {
    const ipos = await Ipo.find({ status: 'listed' });
    res.json(ipos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/ipos/upcoming
router.get('/upcoming', async (req, res) => {
  try {
    const ipos = await Ipo.find({ status: 'upcoming' });
    res.json(ipos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
