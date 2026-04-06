const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect('mongodb://localhost:27017/mini-wallet');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    if (error.name === 'MongoNetworkError') {
      console.error('Network connection error - check MongoDB server status');
    } else if (error.name === 'MongoServerSelectionError') {
      console.error('Server selection error - check MongoDB configuration');
    } else if (error.name === 'MongoTimeoutError') {
      console.error('Connection timeout - check network and server');
    } else if (error.message && error.message.includes('ECONNREFUSED')) {
      console.error('Connection refused - check if MongoDB is running');
    }

    console.log('Retrying connection in 5 seconds...');
    setTimeout(() => {
      connectDB().catch(err => {
        if (err) {
          console.error('Retry failed:', err.message);
        } else {
          console.log('Connection retry successful');
        }
      });
    }, 5000);
  }
};

module.exports = connectDB;