const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

beforeAll(async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}, 15000);

describe('Company Profile & Legal Details Module Tests', () => {
  let token;
  let orgId;

  test('1. Register and setup test org', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Company Test Admin',
        email: 'admin_company_' + Date.now() + '@testcorp.com',
        password: 'password123',
        organizationName: 'Global Enterprises Ltd'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    token = res.body.data.token;
    orgId = res.body.data.organization.id;
  });

  test('2. Get company profile successfully', async () => {
    const res = await request(app)
      .get('/api/v1/company/profile')
      .set('Authorization', 'Bearer ' + token)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.legalName).toEqual('Global Enterprises Ltd');
  });

  test('3. Update company profile with all fields & persist in MongoDB', async () => {
    const updatePayload = {
      legalName: 'Global Enterprises Corporation LLC',
      tradingName: 'Global Corp',
      registrationNumber: 'REG-USA-998877',
      taxId: 'TAX-US-554433',
      foundedYear: 2010,
      employeeCount: '51-200',
      contactEmail: 'contact@globalenterprises.com',
      contactPhone: '+1-800-555-0199',
      website: 'https://www.globalenterprises.com',
      address: {
        street: '500 Market Street, Suite 1200',
        city: 'San Francisco',
        state: 'California',
        postalCode: '94105',
        country: 'United States'
      },
      description: 'Leading provider of enterprise tender bidding and government procurement solutions.'
    };

    const res = await request(app)
      .put('/api/v1/company/profile')
      .set('Authorization', 'Bearer ' + token)
      .set('x-organization-id', orgId)
      .send(updatePayload);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.legalName).toEqual(updatePayload.legalName);
    expect(res.body.data.tradingName).toEqual(updatePayload.tradingName);
    expect(res.body.data.registrationNumber).toEqual(updatePayload.registrationNumber);
    expect(res.body.data.taxId).toEqual(updatePayload.taxId);
    expect(res.body.data.foundedYear).toEqual(updatePayload.foundedYear);
    expect(res.body.data.employeeCount).toEqual(updatePayload.employeeCount);
    expect(res.body.data.contactEmail).toEqual(updatePayload.contactEmail);
    expect(res.body.data.website).toEqual(updatePayload.website);
    expect(res.body.data.address.city).toEqual(updatePayload.address.city);
    expect(res.body.data.description).toEqual(updatePayload.description);
    expect(res.body.data).toHaveProperty('updatedAt');
  });

  test('4. Fail update on invalid contact email format', async () => {
    const res = await request(app)
      .put('/api/v1/company/profile')
      .set('Authorization', 'Bearer ' + token)
      .set('x-organization-id', orgId)
      .send({ contactEmail: 'invalid-email-format' });

    expect(res.statusCode).toBeGreaterThanOrEqual(400);
  });
});
