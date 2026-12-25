const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('BidTender AI Bid/No-Bid Decision Intelligence API Tests - Prompt 12', () => {
  let token;
  let orgId;
  let tenderId;
  let otherToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    }

    // Register user & org
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Decision Admin',
        email: `decision_admin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@decisionorg.com`,
        password: 'password123',
        organizationName: 'Decision Corp ' + Date.now()
      });

    token = regRes.body.data.token;
    orgId = regRes.body.data.organization.id;

    // Register another user for tenant isolation
    const regRes2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Other User',
        email: `other_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@otherorg.com`,
        password: 'password123',
        organizationName: 'Other Org ' + Date.now()
      });
    otherToken = regRes2.body.data.token;

    // Create a test tender
    const tenderRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Cloud Migration & Security RFP',
        tenderNumber: 'RFP-DECISION-001',
        description: 'Migrate enterprise legacy systems to secure cloud infrastructure.',
        issuingAgency: 'Federal Tech Board',
        category: 'IT & Cloud',
        estimatedValue: { amount: 1200000, currency: 'USD' },
        emd: { amount: 25000, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 20 * 86400000).toISOString(),
        eligibilityCriteria: ['ISO 27001 Certified', 'Minimum 5 years experience'],
        requiredDocuments: ['Company Registration Certificate', 'Audited Financials'],
        status: 'Published'
      });

    tenderId = tenderRes.body.data._id;
  }, 35000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('1. Perform AI Bid/No-Bid Decision Analysis', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .post(`/api/v1/tenders/${tenderId}/bid-decision`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('overallScore');
    expect(res.body.data).toHaveProperty('recommendation');
    expect(['bid', 'no_bid', 'conditional_bid']).toContain(res.body.data.recommendation);
    expect(res.body.data.criteriaEvaluations.length).toBeGreaterThan(0);
  });

  test('2. Get Bid Decision Analysis History', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}/bid-decision`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('overallScore');
    expect(Array.isArray(res.body.history)).toBe(true);
  });

  test('4. Handle unknown/missing qualifications and documents with UNKNOWN status and NEEDS REVIEW recommendation', async () => {
    // Create a new organization with NO qualifications and NO company profile financials / documents
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Empty Org Admin',
        email: `empty_org_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@emptyorg.com`,
        password: 'password123',
        organizationName: 'Empty Org ' + Date.now()
      });

    const emptyToken = regRes.body.data.token;
    const emptyOrgId = regRes.body.data.organization.id;

    // Create a tender with specific criteria and required documents that the empty org does not possess
    const tenderRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${emptyToken}`)
      .set('x-organization-id', emptyOrgId)
      .send({
        title: 'Specialized Defense RFP',
        tenderNumber: 'RFP-UNKNOWN-002',
        description: 'Requires advanced aerospace certification and ISO 14001.',
        issuingAgency: 'Ministry of Defense',
        category: 'Defense',
        estimatedValue: { amount: 5000000, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        eligibilityCriteria: ['Advanced Aerospace Certification', 'ISO 14001'],
        requiredDocuments: ['Secret Security Clearance', 'Environmental Audit Report'],
        status: 'Published'
      });

    const newTenderId = tenderRes.body.data._id;

    const res = await request(app)
      .post(`/api/v1/tenders/${newTenderId}/bid-decision`)
      .set('Authorization', `Bearer ${emptyToken}`)
      .set('x-organization-id', emptyOrgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.recommendation).toEqual('conditional_bid');
    expect(res.body.data.detailedAnalysis.recommendation).toEqual('NEEDS REVIEW');

    const techEval = res.body.data.criteriaEvaluations.find(c => c.criterion === 'Technical Qualification');
    expect(techEval.status).toEqual('unknown');
    expect(techEval.score).toEqual(0);

    const docEval = res.body.data.criteriaEvaluations.find(c => c.criterion === 'Document Availability');
    expect(docEval.status).toEqual('unknown');
    expect(docEval.score).toEqual(0);
  });
});
