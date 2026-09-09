const { PrismaClient } = require('@prisma/client');
const dotenv = require('dotenv');

dotenv.config();

const basePrisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
});

// Resilient query layer for serverless Neon database cold-starts & connection pooling
const prisma = basePrisma.$extends({
  query: {
    $allOperations({ model, operation, args, query }) {
      const executeWithRetry = async (attempt = 1) => {
        try {
          return await query(args);
        } catch (err) {
          const isTransientConnError = 
            err.code === 'P1001' || 
            err.code === 'P1017' || 
            (typeof err.message === 'string' && err.message.includes("Can't reach database server"));

          if (isTransientConnError && attempt <= 3) {
            console.warn(`[Neon DB Resilience] Transient DB connection blip (${err.code || 'P1001'}). Neon waking up... Retrying query (attempt ${attempt}/3) in ${attempt * 1200}ms...`);
            await new Promise(res => setTimeout(res, attempt * 1200));
            return executeWithRetry(attempt + 1);
          }
          throw err;
        }
      };
      return executeWithRetry();
    }
  }
});

module.exports = prisma;

