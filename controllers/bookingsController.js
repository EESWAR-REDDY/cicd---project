const Booking = require('../models/Booking');
const Car = require('../models/Car');

function toMidnight(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function diffDaysInclusive(start, end) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diff = Math.round((toMidnight(end) - toMidnight(start)) / msPerDay);
  return diff + 1;
}

exports.listMyBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id })
    .populate('car')
    .sort({ createdAt: -1 });
  return res.render('bookings', { bookings });
};

exports.showCreateBookingForm = async (req, res) => {
  const car = await Car.findById(req.params.carId);
  if (!car) return res.status(404).render('error', { message: 'Car not found' });
  return res.render('create-booking', { car });
};

exports.createBooking = async (req, res) => {
  const car = await Car.findById(req.params.carId);
  if (!car) return res.status(404).render('error', { message: 'Car not found' });
  if (!car.available) {
    req.flash('error_msg', 'This car is not available right now.');
    return res.redirect(`/cars/${car._id}`);
  }

  const { startDate, endDate } = req.body;
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    req.flash('error_msg', 'Please provide valid start and end dates.');
    return res.redirect(`/bookings/create/${car._id}`);
  }
  if (toMidnight(end) < toMidnight(start)) {
    req.flash('error_msg', 'End date must be the same as or after start date.');
    return res.redirect(`/bookings/create/${car._id}`);
  }

  const days = diffDaysInclusive(start, end);
  const totalPrice = days * car.price;

  const booking = new Booking({
    user: req.user.id,
    car: car.id,
    startDate: start,
    endDate: end,
    totalPrice,
    status: 'BOOKED'
  });

  await booking.save();

  car.available = false;
  await car.save();

  req.flash('success_msg', 'Booking created successfully.');
  return res.redirect('/bookings');
};

exports.cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).render('error', { message: 'Booking not found' });

  if (booking.user.toString() !== req.user.id) {
    return res.status(401).render('error', { message: 'Not authorized' });
  }

  booking.status = 'CANCELLED';
  await booking.save();

  const car = await Car.findById(booking.car);
  if (car) {
    car.available = true;
    await car.save();
  }

  return res.redirect('/bookings');
};
