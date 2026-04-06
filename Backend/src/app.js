const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const connectDB = require('./config/db');
const walletRoutes = require('./routes/wallet.routes');
const userRoutes = require('./routes/user.routes');
const { globalLimiter } = require('./middlewares/rateLimiter');
const cors = require('./middlewares/cors');

const app = express();

connectDB();

// Apply CORS middleware
cors(app);

// Enhanced error handling middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

app.use(express.json());
app.use(globalLimiter);
app.use('/api', userRoutes);
app.use('/api', walletRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Mini Wallet Service API',
    version: '1.0.0',
    endpoints: {
        users: {
            createUser: 'POST /api/users',
            getUser: 'GET /api/users/:userId',
            getAllUsers: 'GET /api/users'
        },
        wallets: {
          createWallet: 'POST /api/wallets',
          creditWallet: 'POST /api/wallets/:userId/credit',
          debitWallet: 'POST /api/wallets/:userId/debit',
          getWalletDetails: 'GET /api/wallets/:userId',
          getWalletBalance: 'GET /api/wallets/:userId/balance',
          updateWallet: 'PUT /api/wallets/:userId',
          deleteWallet: 'DELETE /api/wallets/:userId'
      }
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

module.exports = app;