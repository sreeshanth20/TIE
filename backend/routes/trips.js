const express = require('express');
const router = express.Router();
const Trip = require('../models/Trip');
const { protect } = require('../middleware/auth');

// GET /api/trips — get all trips for logged-in user
router.get('/', protect, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, trips });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/trips/active — get currently active trip
router.get('/active', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({ user: req.user.id, status: 'active' });
    if (!trip) return res.status(404).json({ error: 'No active trip found' });
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/trips/:id — get single trip
router.get('/:id', protect, async (req, res) => {
  try {
    const trip = await Trip.findOne({ _id: req.params.id, user: req.user.id });
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/trips/:id/activate — start a trip (set to active)
router.patch('/:id/activate', protect, async (req, res) => {
  try {
    // Deactivate any currently active trips first
    await Trip.updateMany({ user: req.user.id, status: 'active' }, { status: 'planned' });
    const trip = await Trip.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status: 'active' },
      { new: true }
    );
    res.json({ success: true, trip });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/trips/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Trip.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ success: true, message: 'Trip deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
