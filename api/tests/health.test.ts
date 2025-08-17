import request from 'supertest';
import { expect } from 'chai';
import app from '../src/app'; // We'll create this next

describe('Health Endpoints', () => {
  describe('GET /health', () => {
    it('should return 200 and health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).to.have.property('status', 'OK');
      expect(response.body).to.have.property('message', 'Server is running');
      expect(response.body).to.have.property('environment');
      expect(response.body).to.have.property('version');
      expect(response.body).to.have.property('database');
      expect(response.body).to.have.property('timestamp');
      
      expect(response.body.database).to.have.property('type');
      expect(response.body.database).to.have.property('connected', true);
    });

    it('should have correct response headers', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.headers['content-type']).to.match(/json/);
      expect(response.headers['access-control-allow-origin']).to.equal('*');
    });
  });

  describe('GET /api/info', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/api/info')
        .expect(200);

      expect(response.body).to.have.property('name', 'Products API');
      expect(response.body).to.have.property('version');
      expect(response.body).to.have.property('environment');
      expect(response.body).to.have.property('endpoints');
      
      expect(response.body.endpoints).to.have.property('health');
      expect(response.body.endpoints).to.have.property('products');
      expect(response.body.endpoints).to.have.property('info');
    });
  });

  describe('GET /nonexistent', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/nonexistent')
        .expect(404);

      expect(response.body).to.have.property('error', 'Endpoint not found');
      expect(response.body).to.have.property('available_endpoints');
    });
  });
});
