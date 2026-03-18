const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Car = require('../models/Car');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car_rental';

const cars = [
  {
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    type: 'sedan',
    price: 3500,
    description: 'Comfortable mid-size sedan with great fuel efficiency and spacious interior.',
    features: ['Automatic', 'Air Conditioning', 'Bluetooth'],
    image: 'toyota_camry.svg'
  },
  {
    make: 'Ford',
    model: 'EcoSport',
    year: 2019,
    type: 'suv',
    price: 2800,
    description: 'Compact SUV ideal for city drives and light off-road.',
    features: ['Manual', '4WD', 'USB Charging'],
    image: 'ford_ecosport.svg'
  },
  {
    make: 'Honda',
    model: 'City',
    year: 2021,
    type: 'sedan',
    price: 3000,
    description: 'Reliable sedan with a smooth ride and efficient engine.',
    features: ['Automatic', 'Cruise Control', 'GPS'],
    image: 'honda_city.svg'
  },
  {
    make: 'BMW',
    model: '5 Series',
    year: 2022,
    type: 'luxury',
    price: 12000,
    description: 'Premium luxury sedan with advanced features and high performance.',
    features: ['Automatic', 'Leather Seats', 'Sunroof'],
    image: 'bmw_5series.svg'
  },
  {
    make: 'Maruti',
    model: 'Alto',
    year: 2018,
    type: 'hatchback',
    price: 1200,
    description: 'Economical hatchback, perfect for short city trips.',
    features: ['Manual', 'AC', 'Compact'],
    image: 'maruti_alto.svg'
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB for seeding');

    const count = await Car.countDocuments();
    if (count > 0) {
      console.log(`Database already has ${count} car(s). Skipping seeding.`);
      process.exit(0);
    }

    await Car.insertMany(cars);
    console.log('Inserted sample car data');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
