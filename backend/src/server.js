const dotenv = require('dotenv');
const http = require('http');
const app = require('./app');
const prisma = require('./config/prisma'); // DB Connection config
const { initSocket } = require('./socket');

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

dotenv.config();

const PORT = process.env.PORT || 5000;

let server;

// Verify Database Connection and start server with retry logic
const startServer = async () => {
  const MAX_RETRIES = 5;
  const RETRY_DELAY_MS = 3000;
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      // Test database connection
      await prisma.$connect();
      console.log('Successfully connected to the Neon PostgreSQL database! 🔌');

      const httpServer = http.createServer(app);
      initSocket(httpServer);

      server = httpServer.listen(PORT, () => {
        console.log(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT} 🚀`);
      });
      return;
    } catch (error) {
      retries += 1;
      console.error(`Database connection attempt ${retries}/${MAX_RETRIES} failed:`, error.message);
      if (retries < MAX_RETRIES) {
        console.log(`Retrying connection in ${RETRY_DELAY_MS / 1000} seconds...`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      } else {
        console.error('Max database connection retries reached. Exiting... 💥');
        process.exit(1);
      }
    }
  }
};

startServer();

// Handle unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});
