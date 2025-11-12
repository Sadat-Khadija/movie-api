const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    year: { type: Number, min: 1888 },
    genre: { type: String, trim: true },
    rating: { type: Number, min: 0, max: 10 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
