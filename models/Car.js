const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
  make: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  type: {
    type: String,
    enum: ['sedan', 'suv', 'hatchback', 'convertible', 'luxury'],
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  available: {
    type: Boolean,
    default: true
  },
  image: {
    type: String,
    default: 'default-car.jpg'
  },
  description: {
    type: String,
    required: true
  },
  features: {
    type: [String],
    default: []
  }
});

const Car = mongoose.model('Car', CarSchema);

module.exports = Car;