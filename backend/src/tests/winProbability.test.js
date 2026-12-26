const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('BidTender AI-Powered Tender Win Probability Predictor Tests - Prompt 14', () => {
  let token, orgId, tenderId, otherToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });
    }

    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'WinPred Admin',
        email: `winpred_admin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@winpredorg.com`,
        password: 'password123',
        organizationName: 'WinPred Corp ' + Date.now()
      });

    token = regRes.body.data.token;
    orgId = regRes.body.data.organization.id;

    const regRes2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Other WinPred User',
        email: `other_winpred_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@otherorg.com`,
        password: 'password123',
        organizationName: 'Other WinPred Org ' + Date.now()
      });
    otherToken = regRes2.body.data.token;

    const tenderRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Cloud AI Predictor Tender',
        tenderNumber: 'TENDER-WIN-001',
        description: 'Predictive analytics and AI infrastructure.',
        issuingAgency: 'Tech Agency',
        category: 'IT Services',
        estimatedValue: { amount: 1500000, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 20 * 86400000).toISOString(),
        status: 'Published'
      });

    tenderId = tenderRes.body.data._id;
  }, 35000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('1. Generate Win Probability Prediction', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .post(`/api/v1/tenders/${tenderId}/win-probability`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.overallProbability).toBeDefined();
    expect(res.body.data.classification).toBeDefined();
    expect(res.body.data.confidenceLevel).toBeDefined();
    expect(res.body.data.positiveFactors.length).toBeGreaterThan(0);
    expect(res.body.data.recommendations.length).toBeGreaterThan(0);
  });

  test('2. Get Win Probability Prediction for Tender', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}/win-probability`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.overallProbability).toBeDefined();
  });

  test('3. Get Win Probability History and Insights', async () => {
    expect(tenderId).toBeDefined();

    // Trigger recalculation
    await request(app)
      .post(`/api/v1/tenders/${tenderId}/win-probability`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    const historyRes = await request(app)
      .get(`/api/v1/tenders/${tenderId}/win-probability/history`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(historyRes.status).toBe(200);
    expect(historyRes.body.count).toBeGreaterThanOrEqual(2);

    const insightsRes = await request(app)
      .get(`/api/v1/tenders/${tenderId}/win-probability/insights`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(insightsRes.status).toBe(200);
    expect(insightsRes.body.data.positiveFactors).toBeDefined();
  });

  test('4. Tenant Isolation - Other organization cannot access win probability', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}/win-probability`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('x-organization-id', orgId); // Or mismatched org

    expect(res.status).toBe(404);
  });

  test('5. Get Win Probability Analytics Summary', async () => {
    const res = await request(app)
      .get(`/api/v1/win-probability/analytics`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.averagePredictedProbability).toBeDefined();
    expect(res.body.data.highProbabilityCount).toBeDefined();
  });
});

