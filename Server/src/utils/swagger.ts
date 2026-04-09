import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Dokümantasyonu',
      version: '1.0.0',
      description: 'Node.js, Express ve TypeORM kullanarak oluşturulan API dokümantasyonu',
    },
    servers: [
      {
        url: 'http://localhost:3000', // Geliştirme URL'sini buraya ekleyin
      },
    ],
  },
  apis: ['../routes/**/*.ts'], // Route dosyalarının yolunu belirtin
};

const swaggerSpec = swaggerJsdoc(options);

const swaggerDocs = (app: any) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log('Swagger dokümantasyonu: http://localhost:3000/api-docs');
};

export default swaggerDocs;
