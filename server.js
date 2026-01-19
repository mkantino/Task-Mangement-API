const app = require('./src/app');
const connectDB = require('./src/config/db');
const { port } = require('./src/config/env');

// Connect to database
connectDB();

// Do not force IPv4-only binding (0.0.0.0). Let Node bind to the default
// host (typically '::') so both IPv6 localhost (::1) and IPv4 (127.0.0.1)
// clients can connect reliably on Windows.
const server = app.listen(port, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${port}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
