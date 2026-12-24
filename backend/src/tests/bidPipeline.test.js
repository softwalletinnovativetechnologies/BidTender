const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('BidTender Bid Application Pipeline API Tests - Prompt 8', () => {
  let token;
  let orgId;
  let tenderId;
  let bidId;
  let otherToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    }

    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Bid Manager',
        email: `bid_mgr_${Date.now()}_${Math.random()}@bidorg.com`,
        password: 'password123',
        organizationName: 'Bid Corp LLC'
      });

    token = regRes.body.data.token;
    orgId = regRes.body.data.organization.id;

    const regRes2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Intruder User',
        email: `intruder_${Date.now()}_${Math.random()}@intruderorg.com`,
        password: 'password123',
        organizationName: 'Intruder Org Inc'
      });

    otherToken = regRes2.body?.data?.token || regRes2.body?.token;
    if (!otherToken) {
      console.error('regRes2 failed:', regRes2.body);
    }

    const tenderRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Smart City IoT RFP',
        tenderNumber: 'TENDER-IoT-2026',
        description: 'Provisioning enterprise IoT sensor network.',
        issuingAgency: 'Municipal Corporation',
        estimatedValue: { amount: 1200000, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 45 * 86400000).toISOString(),
        status: 'Published'
      });

    tenderId = tenderRes.body.data._id;
  }, 35000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('1. Create Bid Application as Draft', async () => {
    expect(tenderId).toBeDefined();
    const res = await request(app)
      .post('/api/v1/bids')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        tender: tenderId,
        title: 'Proposal for Smart City IoT',
        referenceNumber: 'BID-REF-001',
        financialQuotation: { amount: 950000, currency: 'USD' },
        technicalProposal: 'IoT sensor deployment.'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('_id');
    expect(res.body.data.status).toEqual('draft');
    bidId = res.body.data._id;
  });

  test('2. Save Draft Again Updates Existing Draft Without Duplication', async () => {
    expect(tenderId).toBeDefined();
    const res = await request(app)
      .post('/api/v1/bids')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        tender: tenderId,
        title: 'Updated Proposal for Smart City IoT',
        financialQuotation: { amount: 960000, currency: 'USD' }
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.title).toEqual('Updated Proposal for Smart City IoT');
  });

  test('3. List and Filter Bid Applications', async () => {
    const res = await request(app)
      .get('/api/v1/bids?status=draft')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('4. Get Bid Dashboard Statistics', async () => {
    const res = await request(app)
      .get('/api/v1/bids/dashboard')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.summary).toHaveProperty('total');
  });

  test('5. Upload Document to Bid', async () => {
    expect(bidId).toBeDefined();
    const res = await request(app)
      .post(`/api/v1/bids/${bidId}/documents`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        name: 'Tech_Diagram.pdf',
        fileUrl: 'https://storage.bidtender.io/bids/diagram.pdf',
        fileType: 'application/pdf'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
  });

  test('6. Submit Bid Application', async () => {
    expect(bidId).toBeDefined();
    const res = await request(app)
      .post(`/api/v1/bids/${bidId}/submit`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({ remarks: 'Submitted' });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.status).toEqual('submitted');
  });

  test('7. Tenant Isolation Enforcement', async () => {
    expect(bidId).toBeDefined();
    const res = await request(app)
      .get(`/api/v1/bids/${bidId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('x-organization-id', '000000000000000000000000');

    expect(res.statusCode).toEqual(404);
  });
});
