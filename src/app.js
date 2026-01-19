const express = require('express');
const cors = require('cors');
const limiter = require('./middleware/rateLimit.middleware');
const errorHandler = require('./middleware/error.middleware');

// Route files
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json());

// Rate limiting
app.use('/api', limiter);

// Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error Handler (must be last middleware)
app.use(errorHandler);

module.exports = app;
