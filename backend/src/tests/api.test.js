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

describe('BidTender Backend API Integration Tests - Prompt 6', () => {
  let token;
  let orgId;
  let documentId;

  test('1. User Registration & Auth', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Test Admin',
        email: `admin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}@testorg.com`,
        password: 'password123',
        organizationName: 'Test Corp'
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('token');

    token = res.body.data.token;
    orgId = res.body.data.organization.id;
  }, 35000);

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

  test('4. Company Profile Management', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/company/profile')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(res.body.data).toHaveProperty('legalName', 'Test Corp');

    const updateRes = await request(app)
      .put('/api/v1/company/profile')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({ website: 'https://testcorp.com', employeeCount: '51-200' });

    expect(updateRes.statusCode).toEqual(200);
    expect(updateRes.body.data.website).toEqual('https://testcorp.com');
  });

  test('5. Qualifications Management', async () => {
    expect(orgId).toBeDefined();
    const createRes = await request(app)
      .post('/api/v1/company/qualifications')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        title: 'ISO 9001 Certification',
        category: 'certification',
        issuer: 'BSI',
        issueDate: '2025-01-01',
        expiryDate: '2028-01-01',
        credentialId: 'ISO-998877'
      });

    expect(createRes.statusCode).toEqual(201);
    expect(createRes.body.success).toEqual(true);

    const listRes = await request(app)
      .get('/api/v1/company/qualifications')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(listRes.statusCode).toEqual(200);
    expect(listRes.body.data.length).toBeGreaterThan(0);
  });

  test('6. Document Repository, Upload, Versioning & Expiry', async () => {
    expect(orgId).toBeDefined();
    const uploadRes = await request(app)
      .post('/api/v1/company/documents')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        name: 'Company Compliance Policy.pdf',
        category: 'compliance',
        fileType: 'application/pdf',
        fileSize: 204800,
        fileUrl: 'https://storage.bidtender.io/compliance.pdf',
        expiryDate: new Date(Date.now() + 60 * 86400000).toISOString()
      });

    expect(uploadRes.statusCode).toEqual(201);
    expect(uploadRes.body.success).toEqual(true);
    expect(uploadRes.body.data.version).toEqual(1);
    documentId = uploadRes.body.data._id;

    // Test versioning by uploading new version
    const versionRes = await request(app)
      .post('/api/v1/company/documents')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId)
      .send({
        name: 'Company Compliance Policy v2.pdf',
        category: 'compliance',
        fileType: 'application/pdf',
        fileSize: 210000,
        fileUrl: 'https://storage.bidtender.io/compliance_v2.pdf',
        previousDocumentId: documentId
      });

    expect(versionRes.statusCode).toEqual(201);
    expect(versionRes.body.data.version).toEqual(2);

    // Test listing and category filtering
    const listRes = await request(app)
      .get('/api/v1/company/documents?category=compliance')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(listRes.statusCode).toEqual(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
  });

  test('7. Analytics Summary Endpoint', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/analytics/summary')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
  });

  test('8. Analytics CSV Export Endpoint', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/analytics/export-csv')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.text).toContain('Tender ID');
  });

  test('9. Audit Logs Endpoint', async () => {
    expect(orgId).toBeDefined();
    const res = await request(app)
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .set('x-organization-id', orgId);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toEqual(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('10. User Role Validation & Login', async () => {
    // Test that direct User model creation with role: 'admin' succeeds without validation error
    const User = require('../models/User');
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const adminUser = await User.create({
      name: 'Direct Admin Role User',
      email: `admin_role_${Date.now()}@testorg.com`,
      password: hashedPassword,
      role: 'admin',
      isVerified: true
    });

    expect(adminUser).toBeDefined();
    expect(adminUser.role).toEqual('admin');

    // Test Login with valid credentials
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: adminUser.email,
        password: 'password123'
      });

    expect(loginRes.statusCode).toEqual(200);
    expect(loginRes.body.success).toEqual(true);
    expect(loginRes.body.data.user.role).toEqual('admin');
  });
});
