const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('BidTender Tender Management & PDF Processing API Tests - Prompt 7', () => {
  let token;
  let orgId;
  let tenderId;
  let documentId;
  let otherToken;

  beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bidtender_test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    }

    // Register primary test user & org
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Tender Admin',
        email: `tender_admin_${Date.now()}_${Math.random()}@tenderorg.com`,
        password: 'password123',
        organizationName: 'Tender Corp Inc'
      });

    token = regRes.body.data.token;
    orgId = regRes.body.data.organization.id;

    // Register secondary user for isolation testing
    const regRes2 = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Attacker User',
        email: `attacker_${Date.now()}_${Math.random()}@attackerorg.com`,
        password: 'password123',
        organizationName: 'Attacker Org LLC'
      });

    otherToken = regRes2.body.data.token;
    if (regRes2.body && regRes2.body.data && regRes2.body.data.token) {
      otherToken = regRes2.body.data.token;
    } else {
      console.error('regRes2 failed:', regRes2.body);
    }
  }, 35000);

  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  });

  test('1. Create Tender API', async () => {
    const res = await request(app)
      .post('/api/v1/tenders')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Enterprise Cloud Infrastructure RFP',
        tenderNumber: 'RFP-2026-001',
        description: 'Provide end-to-end cloud migration and Kubernetes infrastructure.',
        issuingAgency: 'Department of IT Services',
        category: 'IT & Cloud',
        location: 'Washington, DC',
        estimatedValue: { amount: 750000, currency: 'USD' },
        emd: { amount: 15000, currency: 'USD' },
        tenderFee: { amount: 200, currency: 'USD' },
        submissionDeadline: new Date(Date.now() + 30 * 86400000).toISOString(),
        status: 'Published'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('_id');
    tenderId = res.body.data._id;
  });

  test('2. List and Search Tenders with Pagination & Filters', async () => {
    const res = await request(app)
      .get('/api/v1/tenders?search=Cloud')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.pagination).toBeDefined();
  });

  test('3. Get Tender Dashboard Summary Analytics', async () => {
    const res = await request(app)
      .get('/api/v1/tenders/dashboard')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.summary).toHaveProperty('total');
    expect(res.body.data.summary).toHaveProperty('active');
  });

  test('4. Upload Tender Document (PDF) & Metadata', async () => {
    expect(tenderId).toBeDefined();
    const res = await request(app)
      .post(`/api/v1/tenders/${tenderId}/documents`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        name: 'RFP_Specification_Doc.pdf',
        fileUrl: 'https://storage.bidtender.io/tenders/rfp_001.pdf',
        fileType: 'application/pdf',
        fileSize: 512000,
        documentType: 'rfp_document'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('_id');
    documentId = res.body.data._id;
  });

  test('5. PDF Text Extraction & Automated Analysis', async () => {
    expect(tenderId).toBeDefined();
    expect(documentId).toBeDefined();

    const res = await request(app)
      .post(`/api/v1/tenders/${tenderId}/documents/${documentId}/extract`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('extractedInfo');
    expect(res.body.data.extractedInfo).toHaveProperty('rawText');
  });

  test('6. Review and Confirm Extracted Tender Information', async () => {
    expect(tenderId).toBeDefined();

    const res = await request(app)
      .put(`/api/v1/tenders/${tenderId}/confirm-extraction`)
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'Enterprise Cloud Infrastructure RFP - Confirmed',
        tenderNumber: 'RFP-2026-001-MOD',
        issuingAgency: 'Department of IT Services',
        estimatedValue: 800000,
        submissionDeadline: new Date(Date.now() + 35 * 86400000).toISOString(),
        emd: 15000,
        tenderFee: 200,
        eligibilityCriteria: ['ISO 27001 Certified', 'Min 5 years enterprise experience'],
        requiredDocuments: ['Audited financials', 'Technical proposal'],
        status: 'Under Review'
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data.extractedInfoConfirmed).toEqual(true);
    expect(res.body.data.title).toContain('Confirmed');
  });

  test('7. Organization-Level Data Isolation & Unauthorized Access Prevention', async () => {
    expect(tenderId).toBeDefined();

    // Attempt to access tender from another organization (otherToken)
    const res = await request(app)
      .get(`/api/v1/tenders/${tenderId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .set('x-organization-id', '000000000000000000000000'); // mismatch org

    expect(res.statusCode).toEqual(404);
  });
});
