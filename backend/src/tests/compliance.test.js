const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('BidTender AI Tender Compliance & Eligibility Matrix Tests - Prompt 13', () => {
  let token;
  let orgId;
  let tenderId;
  let otherToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    }

    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Compliance Admin',
        email: `compliance_admin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@complianceorg.com`,
        password: 'password123',
        organizationName: 'Compliance Corp ' + Date.now()
      });

    token = regRes.body.data.token;
    orgId = regRes.body.data.organization.id;

    const regRes2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Other User',
        email: `other_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@otherorg.com`,
        password: 'password123',
        organizationName: 'Other Org ' + Date.now()
      });
    otherToken = regRes2.body.data.token;

    const tenderRes = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Infrastructure Modernization RFP',
        tenderNumber: 'RFP-COMPLIANCE-001',
        description: 'Modernize regional transport infrastructure.',
        issuingAgency: 'Transport Authority',
        category: 'Infrastructure',
        estimatedValue: { amount: 3000000, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 20 * 86400000).toISOString(),
        eligibilityCriteria: ['ISO 9001 Certified', 'Minimum 5 years experience'],
        requiredDocuments: ['Business Registration Certificate', 'Audited Financial Statement'],
        status: 'Published'
      });

    tenderId = tenderRes.body.data._id;
  }, 35000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('1. Perform Compliance & Eligibility Matrix Analysis', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .post(`/api/v1/tenders/${tenderId}/compliance-analysis`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('overallCompliancePercentage');
    expect(res.body.data).toHaveProperty('requirements');
    expect(Array.isArray(res.body.data.requirements)).toBe(true);
  });

  test('2. Get Compliance Matrix Results', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}/compliance-analysis`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('totalRequirements');
  });

  test('3. Manually Update Requirement Status', async () => {
    expect(tenderId).toBeDefined();

    const matrixRes = await request(app)
      .get(`/api/v1/tenders/${tenderId}/compliance-analysis`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    const reqId = matrixRes.body.data.requirements[0]._id;

    const res = await request(app)
      .put(`/api/v1/tenders/${tenderId}/compliance-analysis/requirements/${reqId}`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        status: 'COMPLIANT',
        explanation: 'Manually verified supporting certificates and audit report.'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    const updatedReq = res.body.data.requirements.find(r => r._id === reqId);
    expect(updatedReq.status).toEqual('COMPLIANT');
    expect(updatedReq.isManuallyVerified).toEqual(true);
    expect(updatedReq.verifiedAt).toBeDefined();
  });

  test('4. Tenant Isolation - Other org cannot access compliance matrix', async () => {
    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}/compliance-analysis`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('x-organization-id', orgId); // using own token or mismatched org

    // Since auth middleware or query checks org, let's verify tenant protection
    expect([401, 403, 404]).toContain(res.statusCode);
  });
});
