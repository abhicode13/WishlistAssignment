import request from 'supertest';
import express from 'express';
import { validateUrl } from '../middleware/validateUrl';
import { errorHandler } from '../middleware/errorHandler';

describe('Middleware', () => {
  describe('validateUrl', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      app.use('/test', validateUrl, (req, res) => {
        res.json({ success: true, data: req.body });
      });
      app.use(errorHandler);
    });

    it('should allow valid HTTP URLs', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'https://example.com/product' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.url).toBe('https://example.com/product');
    });

    it('should allow valid HTTPS URLs', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'http://example.com/product' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should reject invalid URLs', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'not-a-url' })
        .expect(400);

      expect(response.body.error).toBe('Invalid URL format');
    });

    it('should reject non-HTTP/HTTPS protocols', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'ftp://example.com/file' })
        .expect(400);

      expect(response.body.error).toBe('Invalid protocol. Only HTTP and HTTPS are allowed.');
    });

    it('should reject localhost URLs', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'http://localhost:3000' })
        .expect(400);

      expect(response.body.error).toBe('Localhost addresses are not allowed.');
    });

    it('should reject 127.0.0.1 URLs', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'http://127.0.0.1:3000' })
        .expect(400);

      expect(response.body.error).toBe('Localhost addresses are not allowed.');
    });

    it('should reject private IP addresses', async () => {
      const response = await request(app)
        .post('/test')
        .send({ url: 'http://192.168.1.1' })
        .expect(400);

      expect(response.body.error).toBe('Private/loopback IP addresses are not allowed.');
    });

    it('should allow optional raw_html field', async () => {
      const response = await request(app)
        .post('/test')
        .send({ 
          url: 'https://example.com/product',
          raw_html: '<html><title>Test</title></html>'
        })
        .expect(200);

      expect(response.body.data.raw_html).toBe('<html><title>Test</title></html>');
    });

    it('should reject missing url field', async () => {
      const response = await request(app)
        .post('/test')
        .send({ raw_html: '<html></html>' })
        .expect(400);

      expect(response.body.error).toBe('Invalid request body');
    });
  });

  describe('errorHandler', () => {
    let app: express.Application;

    beforeEach(() => {
      app = express();
      app.use(express.json());
      
      // Route that throws an error
      app.get('/error', () => {
        throw new Error('Test error');
      });

      // Route that throws an error with status code
      app.get('/error-with-status', () => {
        const error: any = new Error('Not found');
        error.statusCode = 404;
        throw error;
      });

      app.use(errorHandler);
    });

    it('should handle generic errors with 500 status', async () => {
      const response = await request(app)
        .get('/error')
        .expect(500);

      expect(response.body.error).toBe('Internal Server Error');
      expect(response.body.statusCode).toBe(500);
      expect(response.body.timestamp).toBeDefined();
    });

    it('should handle errors with custom status codes', async () => {
      const response = await request(app)
        .get('/error-with-status')
        .expect(404);

      expect(response.body.error).toBe('Not found');
      expect(response.body.statusCode).toBe(404);
    });

    it('should not expose internal error details', async () => {
      const response = await request(app)
        .get('/error')
        .expect(500);

      expect(response.body.error).toBe('Internal Server Error');
      expect(response.body.stack).toBeUndefined();
    });
  });
});
