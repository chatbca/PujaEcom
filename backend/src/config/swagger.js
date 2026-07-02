const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Puja E-Commerce Platform API',
      version: '1.0.0',
      description: 'Production-ready backend API documentation for the Puja E-Commerce Platform.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:5000/api/v1',
        description: 'Active API Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token in the format: Bearer <token>',
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './src/routes/v1/*.js'], // Target path for JSDoc documentation
};

// We will scan all router and controller files under src/routes and src/controllers
options.apis = [
  './src/routes/*.js',
  './src/controllers/*.js',
  './src/routes/**/*.js',
];

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
