const Car = require('../models/Car');

exports.listCars = async (req, res) => {
  const cars = await Car.find({ available: true });
  return res.render('cars', { cars });
};

exports.getCarDetails = async (req, res) => {
  const car = await Car.findById(req.params.id);
  if (!car) return res.status(404).render('error', { message: 'Car not found' });
  return res.render('car-details', { car });
};

exports.showAddCarForm = async (req, res) => {
  return res.render('admin/add-car');
};

exports.addCar = async (req, res) => {
  const { make, model, year, type, price, description, features } = req.body;
  const newCar = new Car({
    make,
    model,
    year,
    type,
    price,
    description,
    features: String(features || '')
      .split(',')
      .map((feature) => feature.trim())
      .filter(Boolean)
  });

  await newCar.save();
  return res.redirect('/cars');
};
