const CompanyProfile = require('../models/CompanyProfile');
const Qualification = require('../models/Qualification');
const Document = require('../models/Document');
const TenderDocumentRequirement = require('../models/TenderDocumentRequirement');

async function analyzeBidDecision(tender, organizationId) {
  const companyProfile = await CompanyProfile.findOne({ organization: organizationId, isDeleted: false });
  const qualifications = await Qualification.find({ organization: organizationId, isDeleted: false });
  const documents = await Document.find({ organization: organizationId, isDeleted: false });
  const docRequirements = await TenderDocumentRequirement.find({ tender: tender._id, organization: organizationId });

  const criteria = [];
  let totalScore = 0;
  let maxScore = 0;
  let unknownEvidenceCount = 0;

  // Criterion A: Eligibility
  maxScore += 20;
  const elScore = companyProfile ? 20 : 0;
  totalScore += elScore;
  criteria.push({
    criterion: 'Company Eligibility',
    status: companyProfile ? 'pass' : 'fail',
    notes: companyProfile ? 'Profile established.' : 'Company profile missing. Please establish your company profile.',
    score: elScore
  });

  // Criterion B: Technical Qualification
  maxScore += 20;
  const tenderCriteria = tender.eligibilityCriteria || tender.extractedInfo?.eligibilityCriteria || [];
  const matchedQuals = [];
  const missingQuals = [];

  if (tenderCriteria.length === 0) {
    unknownEvidenceCount++;
    criteria.push({
      criterion: 'Technical Qualification',
      status: 'unknown',
      notes: 'No specific technical criteria listed in tender to match against company qualifications.',
      score: 10
    });
    totalScore += 10;
  } else {
    tenderCriteria.forEach(c => {
      const found = qualifications.find(q => q.title.toLowerCase().includes(c.toLowerCase()));
      if (found) matchedQuals.push(c); else missingQuals.push(c);
    });

    if (qualifications.length === 0 || matchedQuals.length === 0) {
      unknownEvidenceCount++;
      const techScore = 0;
      totalScore += techScore;
      criteria.push({
        criterion: 'Technical Qualification',
        status: 'unknown',
        notes: `0 matched, ${missingQuals.length} missing. Company qualifications unverified or unavailable. Recommended action: Update company qualifications.`,
        score: techScore
      });
    } else {
      const techScore = Math.round((matchedQuals.length / tenderCriteria.length) * 20);
      totalScore += techScore;
      criteria.push({
        criterion: 'Technical Qualification',
        status: techScore >= 14 ? 'pass' : 'warning',
        notes: `${matchedQuals.length} matched, ${missingQuals.length} missing.`,
        score: techScore
      });
    }
  }

  // Criterion C: Financial Capability
  maxScore += 15;
  const hasFinancials = companyProfile && (companyProfile.annualRevenue || companyProfile.financialDetails);
  const finScore = hasFinancials ? 15 : 10;
  totalScore += finScore;
  criteria.push({
    criterion: 'Financial Capability',
    status: hasFinancials ? 'pass' : 'unknown',
    notes: hasFinancials ? 'Financial capacity aligns.' : 'Financial capacity unverified. Recommended action: Update company profile with revenue details.',
    score: finScore
  });

  // Criterion D: Document Availability
  maxScore += 25;
  const reqs = docRequirements.length > 0 ? docRequirements.map(d => d.documentName) : (tender.requiredDocuments || []);
  const missingDocs = [];
  const availableDocs = [];

  if (reqs.length === 0) {
    unknownEvidenceCount++;
    criteria.push({
      criterion: 'Document Availability',
      status: 'unknown',
      notes: 'No specific required documents listed in tender.',
      score: 12
    });
    totalScore += 12;
  } else {
    reqs.forEach(r => {
      const f = documents.find(d => d.name.toLowerCase().includes(r.toLowerCase()));
      if (f) availableDocs.push(r); else missingDocs.push(r);
    });

    if (documents.length === 0 || availableDocs.length === 0) {
      unknownEvidenceCount++;
      const docScore = 0;
      totalScore += docScore;
      criteria.push({
        criterion: 'Document Availability',
        status: 'unknown',
        notes: `0 available, ${missingDocs.length} missing. Required compliance documents unavailable in repository. Recommended action: Upload required RFP documents.`,
        score: docScore
      });
    } else {
      const docScore = Math.round((availableDocs.length / reqs.length) * 25);
      totalScore += docScore;
      criteria.push({
        criterion: 'Document Availability',
        status: docScore >= 15 ? 'pass' : 'warning',
        notes: `${availableDocs.length} available, ${missingDocs.length} missing.`,
        score: docScore
      });
    }
  }

  // Criterion E: Deadline Feasibility
  maxScore += 10;
  let dlScore = 10;
  let dlStatus = 'pass';
  const deadline = tender.submissionDeadline ? new Date(tender.submissionDeadline) : null;
  if (deadline) {
    const days = Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) { dlScore = 0; dlStatus = 'fail'; }
    else if (days < 4) { dlScore = 4; dlStatus = 'warning'; }
  }
  totalScore += dlScore;
  criteria.push({
    criterion: 'Deadline Feasibility',
    status: dlStatus,
    notes: deadline ? `Days remaining evaluated.` : 'No deadline specified.',
    score: dlScore
  });

  // Criterion F: Risk Assessment
  maxScore += 15;
  const riskScore = unknownEvidenceCount > 0 ? 8 : 15;
  totalScore += riskScore;
  criteria.push({
    criterion: 'Risk Assessment',
    status: unknownEvidenceCount > 0 ? 'warning' : 'pass',
    notes: unknownEvidenceCount > 0 ? `${unknownEvidenceCount} evaluation area(s) contain unverified evidence or missing qualifications.` : 'Standard risk profile.',
    score: riskScore
  });

  const finalScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 75;
  let recommendation = 'bid';
  if (finalScore >= 75 && dlStatus !== 'fail' && missingDocs.length <= 1 && unknownEvidenceCount === 0) {
    recommendation = 'bid';
  } else if (finalScore < 40 || dlStatus === 'fail') {
    recommendation = 'no_bid';
  } else {
    recommendation = 'conditional_bid';
  }

  return {
    organization: organizationId,
    tender: tender._id,
    overallScore: finalScore,
    recommendation,
    criteriaEvaluations: criteria,
    aiAnalysisSummary: `Bid Decision Analysis score: ${finalScore}/100. Recommendation: ${recommendation === 'conditional_bid' ? 'NEEDS REVIEW' : recommendation.toUpperCase()}. ${unknownEvidenceCount > 0 ? 'Note: Missing or unverified evidence detected; flagged for review.' : ''}`.trim(),
    detailedAnalysis: {
      recommendation: recommendation === 'conditional_bid' ? 'NEEDS REVIEW' : recommendation.toUpperCase(),
      suitabilityScore: finalScore,
      matchedRequirements: [...matchedQuals, ...availableDocs],
      missingQualifications: missingQuals,
      missingDocuments: missingDocs,
      potentialRisks: [{ category: 'Compliance', severity: unknownEvidenceCount > 0 ? 'Medium' : 'Low', description: unknownEvidenceCount > 0 ? 'Unverified qualifications or missing compliance documents.' : 'Standard contractual terms apply.', reason: 'Evidence verification check.' }],
      reasons: ['Evaluated against company qualifications and repository documents with verification status.'],
      suggestedActions: recommendation === 'bid' ? ['Create bid application', 'Review pricing schedule'] : ['Upload missing documents', 'Review technical criteria & update company profile']
    }
  };
}

module.exports = { analyzeBidDecision };
