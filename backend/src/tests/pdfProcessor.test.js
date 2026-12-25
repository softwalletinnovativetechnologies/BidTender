const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const { extractTenderDetailsFromPDF, validateAndFetchUrl } = require('../services/pdfProcessor');

describe('BidPilot Advanced PDF Processor & URL Security Unit/Integration Tests', () => {
  test('1. Extract tender details from local buffer / mock', async () => {
    const result = await extractTenderDetailsFromPDF(Buffer.from('%PDF-1.4 Test PDF Content with Tender Reference: RFP-2026-TEST, Issuing Authority: Ministry of Health, Estimated Value: $750,000, Submission Deadline: 2026-12-31T12:00:00.000Z'), 'Test_Tender.pdf');
    expect(result).toBeDefined();
    expect(result).toHaveProperty('rawText');
    expect(result).toHaveProperty('issuingAgency');
    expect(result).toHaveProperty('estimatedValue');
    expect(result).toHaveProperty('eligibilityCriteria');
  });

  test('2. Handle empty or corrupted PDF gracefully with fallback or error', async () => {
    const result = await extractTenderDetailsFromPDF(Buffer.from(''), 'Empty.pdf');
    expect(result).toBeDefined();
    expect(result.rawText).toBeDefined();
  });

  test('3. URL Security Protection: Block localhost and internal loopback URLs', async () => {
    await expect(validateAndFetchUrl('http://localhost:8080/secret.pdf')).rejects.toThrow(
      /forbidden|localhost/i
    );
    await expect(validateAndFetchUrl('http://127.0.0.1/tender.pdf')).rejects.toThrow(
      /forbidden|loopback/i
    );
  });

  test('4. URL Security Protection: Block private and internal IP ranges', async () => {
    await expect(validateAndFetchUrl('http://10.0.1.50/tender.pdf')).rejects.toThrow(
      /forbidden|private/i
    );
    await expect(validateAndFetchUrl('http://192.168.1.100/tender.pdf')).rejects.toThrow(
      /forbidden|private/i
    );
  });

  test('5. URL Security Protection: Reject non-HTTP/HTTPS protocols', async () => {
    await expect(validateAndFetchUrl('ftp://example.com/tender.pdf')).rejects.toThrow(
      /protocol/i
    );
    await expect(validateAndFetchUrl('file:///etc/passwd')).rejects.toThrow(
      /protocol/i
    );
  });

  test('7. Handle URL-based attachment extraction gracefully or via mock fetch fallback', async () => {
    // Test passing a valid remote storage URL string to extractTenderDetailsFromPDF
    const result = await extractTenderDetailsFromPDF('https://storage.bidtender.io/tenders/sample_rfp.pdf', 'sample_rfp.pdf');
    expect(result).toBeDefined();
    expect(result).toHaveProperty('rawText');
    expect(result).toHaveProperty('issuingAgency');
  });
});

