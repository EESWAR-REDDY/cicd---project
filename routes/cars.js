const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { ensureAuthenticated } = require('../middleware/auth');

// Get all cars
router.get('/', async (req, res) => {
  try {
    const cars = await Car.find({ available: true });
    res.render('cars', { cars });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Get car details
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).render('error', { message: 'Car not found' });
    }
    res.render('car-details', { car });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// Admin routes - protected
router.get('/admin/add', ensureAuthenticated, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).render('error', { message: 'Access denied' });
  }
  res.render('admin/add-car');
});

router.post('/admin/add', ensureAuthenticated, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).render('error', { message: 'Access denied' });
  }
  
  try {
    const { make, model, year, type, price, description, features } = req.body;
    const newCar = new Car({
      make,
      model,
      year,
      type,
      price,
      description,
      features: features.split(',').map(feature => feature.trim())
    });
    
    await newCar.save();
    res.redirect('/cars');
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;