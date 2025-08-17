import request from 'supertest';
import { expect } from 'chai';
import app from '../src/app';
import { Product } from '../src/database/models';
import { JWTService } from '../src/middlewares/auth';
import { beforeEach, describe, it } from 'node:test';

describe('Products Endpoints', () => {
  let adminToken: string;
  let userToken: string;
  let testProduct: any;

  beforeEach(async () => {

    // Generate tokens
    adminToken = JWTService.generateToken({
      id: 1,
      email: 'admin@test.com',
      role: 'admin'
    });

    userToken = JWTService.generateToken({
      id: 2,
      email: 'user@test.com',
      role: 'user'
    });


  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const response = await request(app)
        .get('/api/products')
        .expect(200);

      expect(response.body).to.have.property('products');
      expect(response.body).to.have.property('pagination');
      expect(response.body.products).to.be.an('array');
      expect(response.body.products).to.have.length(1);
      expect(response.body.products[0]).to.have.property('name', 'Test Product');
      expect(response.body.products[0]).to.have.property('price', 99.99);
    });

    it('should filter by category', async () => {
      await Product.create({
        name: 'Electronics Product',
        price: 599.99,
        description: 'Electronic device',
        category: 'Electronics',
        image: 'electronics.jpg'
      });

      const response = await request(app)
        .get('/api/products?category=Electronics')
        .expect(200);

      expect(response.body).to.have.property('products');
      expect(response.body.products).to.be.an('array');
      expect(response.body.products.length).to.be.greaterThan(0);
      expect(response.body.products.some((product: any) => product.category.includes('Electronics'))).to.be.true;
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return a specific product', async () => {
      const response = await request(app)
        .get(`/api/products/${testProduct.id}`)
        .expect(200);

      expect(response.body).to.have.property('id', testProduct.id);
      expect(response.body).to.have.property('name', 'Test Product');
    });

    it('should return 404 for non-existent product', async () => {
      const response = await request(app)
        .get('/api/products/999')
        .expect(404);

      expect(response.body).to.have.property('error', 'Product not found');
    });

  });

})});
