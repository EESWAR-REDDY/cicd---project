const express = require('express');
const router = express.Router();
const { ensureAuthenticated } = require('../middleware/auth');
const bookingsController = require('../controllers/bookingsController');

// Get user bookings
router.get('/', ensureAuthenticated, (req, res, next) =>
  bookingsController.listMyBookings(req, res).catch(next)
);

// Create booking form
router.get('/create/:carId', ensureAuthenticated, (req, res, next) =>
  bookingsController.showCreateBookingForm(req, res).catch(next)
);

// Create booking
router.post('/create/:carId', ensureAuthenticated, (req, res, next) =>
  bookingsController.createBooking(req, res).catch(next)
);

// Cancel booking
router.post('/cancel/:id', ensureAuthenticated, (req, res, next) =>
  bookingsController.cancelBooking(req, res).catch(next)
);

module.exports = router;