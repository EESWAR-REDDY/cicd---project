const express = require('express');
const router = express.Router();
const { ensureRole } = require('../middleware/auth');
const carsController = require('../controllers/carsController');

// Admin routes - protected
router.get('/admin/add', ensureRole('ADMIN'), (req, res, next) =>
  carsController.showAddCarForm(req, res).catch(next)
);

router.post('/admin/add', ensureRole('ADMIN'), (req, res, next) =>
  carsController.addCar(req, res).catch(next)
);

// Get all cars
router.get('/', (req, res, next) => carsController.listCars(req, res).catch(next));

// Get car details (keep this last so it doesn't swallow other routes)
router.get('/:id', (req, res, next) => carsController.getCarDetails(req, res).catch(next));

module.exports = router;