const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');

const routes = require('./routes/index.routes');
const errorHandler = require('./middleware/errorHandler');
const AppError = require('./utils/AppError');

// Load environment variables
dotenv.config();

const app = express();

// 1. Security Headers
app.use(helmet({
  contentSecurityPolicy: false,
}));

// 2. CORS setup
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['*'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) {
        return callback(null, true);
      }

      // Check if it's a local origin or Vercel deployment preview
      const isLocal = origin.startsWith('http://localhost') || 
                      origin.startsWith('http://127.0.0.1') ||
                      origin.startsWith('https://localhost') ||
                      origin.startsWith('https://127.0.0.1');
      const isVercel = origin.endsWith('.vercel.app');

      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin) || isLocal || isVercel) {
        callback(null, true);
      } else {
        callback(new AppError(`Not allowed by CORS: ${origin}`, 400));
      }
    },
    credentials: true,
  })
);

// 3. Logger Middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 4. Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Static uploads directory mounting (if needed)
app.use('/uploads', express.static('uploads'));

// 6. Register Base API Routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/v1', routes);

// 7. Fallback route for unhandled requests
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// 8. Global Error Handler
app.use(errorHandler);

module.exports = app;
