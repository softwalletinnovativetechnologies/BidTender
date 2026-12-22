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
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  }
});

describe('BidTender Backend API Integration Tests', () => {
  let token;
  let orgId;

  test('1. User Registration & Auth', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test Admin',
        email: `admin_${Date.now()}_${Math.random()}@testorg.com`,
        password: 'password123',
        organizationName: 'Test Corp'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('token');

    token = res.body.data.token;
    orgId = res.body.data.organization.id;
  }, 15000);

  test('2. Get Current User (/me)', async () => {
    expect(token).toBeDefined();
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
  });

  test('3. Organization Isolation & Management', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/organizations/current')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.name).toEqual('Test Corp');
  });

  test('4. Tender Creation & Pagination/Filtering', async () => {
    expect(orgId).toBeDefined();
    const createRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Cloud Infrastructure Upgrade RFP',
        tenderNumber: 'RFP-2026-001',
        issuingAgency: 'Department of Technology',
        description: 'Upgrade cloud infrastructure and security posture.',
        submissionDeadline: new Date(Date.now() + 864000000).toISOString()
      });

    expect(createRes.statusCode).toEqual(201);
    expect(createRes.body.success).toEqual(true);

    const listRes = await request(app)
      .get('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(listRes.statusCode).toEqual(200);
    expect(listRes.body.success).toEqual(true);
    expect(listRes.body.data.length).toBeGreaterThan(0);
    expect(listRes.body).toHaveProperty('pagination');
  });

  test('5. Analytics Summary Endpoint', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/analytics/summary')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('tenders');
    expect(res.body.data).toHaveProperty('bids');
    expect(res.body.data).toHaveProperty('tasks');
  });
});
