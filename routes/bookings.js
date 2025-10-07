const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { ensureAuthenticated } = require('../middleware/auth');

// Get user bookings
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('car')
      .sort({ createdAt: -1 });
    res.render('bookings', { bookings });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Create booking form
router.get('/create/:carId', ensureAuthenticated, async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) {
      return res.status(404).render('error', { message: 'Car not found' });
    }
    res.render('create-booking', { car });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Create booking
router.post('/create/:carId', ensureAuthenticated, async (req, res) => {
  try {
    const car = await Car.findById(req.params.carId);
    if (!car) {
      return res.status(404).render('error', { message: 'Car not found' });
    }
    
    const { startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Calculate days difference
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const totalPrice = diffDays * car.price;
    
    const newBooking = new Booking({
      user: req.user.id,
      car: car.id,
      startDate: start,
      endDate: end,
      totalPrice
    });
    
    await newBooking.save();
    
    // Update car availability
    car.available = false;
    await car.save();
    
    res.redirect('/bookings');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Cancel booking
router.post('/cancel/:id', ensureAuthenticated, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).render('error', { message: 'Booking not found' });
    }
    
    // Check if booking belongs to user
    if (booking.user.toString() !== req.user.id) {
      return res.status(401).render('error', { message: 'Not authorized' });
    }
    
    booking.status = 'cancelled';
    await booking.save();
    
    // Update car availability
    const car = await Car.findById(booking.car);
    car.available = true;
    await car.save();
    
    res.redirect('/bookings');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;