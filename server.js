const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const path = require('path');
const dotenv = require('dotenv');
const flash = require('connect-flash');
const expressLayouts = require('express-ejs-layouts');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const carsRoutes = require('./routes/cars');
const bookingsRoutes = require('./routes/bookings');

// Initialize app
const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongo:27017/car_rental';

// Prepare mongoose options and connect to MongoDB
mongoose.set('strictQuery', false);
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Middleware that doesn't require DB/session
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
// Backwards compatible: serve legacy /img paths, but prefer /images in templates
app.use('/img', express.static(path.join(__dirname, 'public', 'img')));
app.use('/images', express.static(path.join(__dirname, 'public', 'img')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Express layouts middleware
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// Function to start the server — supports an in-memory MongoDB for dev
async function start() {
  let mongod;
  const useInMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let resolvedUri = MONGODB_URI;

  try {
    if (!process.env.MONGODB_URI && useInMemory) {
      // Lazy-require mongodb-memory-server only when needed
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongod = await MongoMemoryServer.create();
      resolvedUri = mongod.getUri();
      console.log('Using in-memory MongoDB for development');
    }

    // Prepare mongoose options and connect
    mongoose.set('strictQuery', false);
    await mongoose.connect(resolvedUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected');

    // Session configuration (requires a running MongoDB)
    app.use(session({
      secret: process.env.SESSION_SECRET || 'dev_secret',
      resave: false,
      saveUninitialized: false,
      store: MongoStore.create({ mongoUrl: resolvedUri }),
      cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
    }));

    // Flash messages and passport (after session)
    app.use(flash());
    require('./config/passport')(passport);
    app.use(passport.initialize());
    app.use(passport.session());

    // Global variables middleware
    app.use((req, res, next) => {
      res.locals.user = req.user || null;
      // connect-flash returns arrays; templates should handle arrays safely
      res.locals.success_msg = req.flash ? req.flash('success_msg') : [];
      res.locals.error_msg = req.flash ? req.flash('error_msg') : [];
      res.locals.error = req.flash ? req.flash('error') : [];
      next();
    });

    // Routes (after auth/session configured)
    app.use('/auth', authRoutes);
    app.use('/cars', carsRoutes);
    app.use('/bookings', bookingsRoutes);

    // Home route
    app.get('/', (req, res) => {
      res.render('index');
    });

    // 404
    app.use((req, res) => {
      res.status(404).render('error', { message: 'Page not found' });
    });

    // Error handler
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
      console.error(err);
      res.status(500).render('error', { message: 'Server error' });
    });

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

    // Graceful shutdown for in-memory mongod
    const shutdown = async () => {
      console.log('Shutting down...');
      server.close();
      await mongoose.disconnect();
      if (mongod) await mongod.stop();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('Failed to start server:', err);
    if (mongod) await mongod.stop();
    process.exit(1);
  }
}

// Start the application
start();