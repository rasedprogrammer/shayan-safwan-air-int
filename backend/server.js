/**
 * @file server.js
 * @description Application entry point
 * @author Shayan Safwan Air International Dev Team
 */
require('dotenv').config();
const app = require('./src/config/app');
const { connectDB } = require('./src/config/database');
const { PORT } = require('./src/config/constants');

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on http://localhost:${PORT}`);
      console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  process.exit(1);
});
