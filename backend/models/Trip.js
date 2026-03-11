const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  name: String,
  time: String,
  duration: String,
  location: String,
  description: String,
  category: { type: String, enum: ['landmark', 'food', 'museum', 'nature', 'transport', 'other'], default: 'other' }
});

const DaySchema = new mongoose.Schema({
  day: Number,
  theme: String,
  activities: [ActivitySchema]
});

const TripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  destination: { type: String, required: true },
  from: String,
  numberOfDays: { type: Number, required: true },
  budget: Number,
  interests: [String],
  pace: String,
  itinerary: [DaySchema],
  budgetBreakdown: {
    travel: String,
    stay: String,
    food: String,
    activities: String
  },
  hotels: [{ name: String, stars: Number, area: String, pricePerNight: String }],
  transport: [String],
  tieInsight: String,
  status: { type: String, enum: ['planned', 'active', 'completed'], default: 'planned' },
  currentDay: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Trip', TripSchema);
