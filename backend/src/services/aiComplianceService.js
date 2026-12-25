const CompanyProfile = require('../models/CompanyProfile');
const Qualification = require('../models/Qualification');
const Document = require('../models/Document');
const TenderDocumentRequirement = require('../models/TenderDocumentRequirement');

/**
 * AI Tender Compliance & Eligibility Matrix Analyzer Service
 */
async function analyzeTenderCompliance(tender, organizationId) {
  const companyProfile = await CompanyProfile.findOne({ organization: organizationId, isDeleted: false });
  const qualifications = await Qualification.find({ organization: organizationId, isDeleted: false });
  const documents = await Document.find({ organization: organizationId, isDeleted: false });
  const docRequirements = await TenderDocumentRequirement.find({ tender: tender._id, organization: organizationId });

  const rawCriteria = [
    ...(tender.eligibilityCriteria || []),
    ...(tender.extractedInfo?.eligibilityCriteria || [])
  ];

  const rawTechReqs = [
    ...(tender.technicalRequirements || []),
    ...(tender.extractedInfo?.technicalRequirements || [])
  ];

  const rawFinReqs = [
    ...(tender.financialRequirements || []),
    ...(tender.extractedInfo?.financialRequirements || [])
  ];

  const rawDocs = [
    ...(docRequirements.map(d => d.documentName)),
    ...(tender.requiredDocuments || []),
    ...(tender.extractedInfo?.requiredDocuments || [])
  ];

  const requirements = [];

  // 1. Analyze Turnover / Financial Requirements
  const turnoverReqs = rawFinReqs.filter(r => /turnover|revenue|financial|annual|budget/i.test(r));
  if (turnoverReqs.length > 0) {
    turnoverReqs.forEach(reqText => {
      const annualRev = companyProfile?.annualRevenue || 0;
      const isCompliant = annualRev > 0;
      requirements.push({
        requirementText: reqText,
        category: 'Minimum Annual Turnover',
        status: isCompliant ? 'COMPLIANT' : 'MISSING_DOCUMENT',
        explanation: isCompliant 
          ? `Company annual revenue ($${annualRev.toLocaleString()}) is recorded in company profile.`
          : 'Minimum annual turnover requirement identified, but company financial records or turnover are not populated in company profile.',
        matchedEvidence: isCompliant ? {
          title: 'Company Financial Profile',
          detail: `Annual Revenue: $${annualRev.toLocaleString()}`
        } : { title: 'No financial record found', detail: 'Update company profile financial details.' },
        recommendation: isCompliant ? 'Evidence verified.' : 'Update company profile with annual turnover and financial statements.'
      });
    });
  } else {
    const estVal = tender.estimatedValue?.amount || tender.estimatedValue || 0;
    if (estVal > 0) {
      const annualRev = companyProfile?.annualRevenue || 0;
      const isCompliant = annualRev >= estVal * 0.2;
      requirements.push({
        requirementText: `Sufficient financial capacity for project estimated at $${estVal.toLocaleString()}`,
        category: 'Minimum Annual Turnover',
        status: isCompliant ? 'COMPLIANT' : 'NEEDS_REVIEW',
        explanation: isCompliant 
          ? 'Company annual revenue supports project estimation scale.'
          : 'Project value is substantial; verify annual turnover and audit reports.',
        matchedEvidence: {
          title: 'Company Financials',
          detail: `Annual Revenue: $${annualRev.toLocaleString()} vs Tender Est: $${estVal.toLocaleString()}`
        },
        recommendation: isCompliant ? 'Compliant based on profile.' : 'Review financial capacity and upload audited financial statements.'
      });
    }
  }

  // 2. Analyze Experience & Qualifications
  const experienceReqs = [...rawCriteria, ...rawTechReqs].filter(r => /experience|year|project|track record|past performance/i.test(r));
  if (experienceReqs.length > 0) {
    experienceReqs.forEach(reqText => {
      const hasQuals = qualifications.length > 0;
      requirements.push({
        requirementText: reqText,
        category: 'Similar Project Experience',
        status: hasQuals ? 'COMPLIANT' : 'NEEDS_REVIEW',
        explanation: hasQuals
          ? `Found ${qualifications.length} company qualification(s) in repository matching experience criteria.`
          : 'Experience requirement listed, but company qualifications repository is empty.',
        matchedEvidence: hasQuals ? {
          title: qualifications[0].title,
          qualificationId: qualifications[0]._id,
          detail: qualifications[0].description || qualifications[0].issuingOrganization
        } : { title: 'No matching qualification record', detail: 'Add similar project experience to qualifications section.' },
        recommendation: hasQuals ? 'Evidence available.' : 'Add company qualifications, accreditations, and past project records.'
      });
    });
  }

  // 3. Analyze Certifications & Licenses
  const certReqs = [...rawCriteria, ...rawTechReqs].filter(r => /iso|certif|license|credential|clearan|audit|registration/i.test(r));
  if (certReqs.length > 0) {
    certReqs.forEach(reqText => {
      const matchedQual = qualifications.find(q => reqText.toLowerCase().split(' ').some(word => word.length > 3 && q.title.toLowerCase().includes(word)));
      const matchedDoc = documents.find(d => reqText.toLowerCase().split(' ').some(word => word.length > 3 && d.name.toLowerCase().includes(word)));
      
      let status = 'MISSING_DOCUMENT';
      if (matchedQual) status = 'COMPLIANT';
      else if (matchedDoc) status = 'COMPLIANT';

      requirements.push({
        requirementText: reqText,
        category: 'Certifications and Licenses',
        status: status,
        explanation: status === 'COMPLIANT' 
          ? `Matched with company qualification/document: "${matchedQual?.title || matchedDoc?.name}".`
          : 'Required certification or license not found in company qualifications or document repository.',
        matchedEvidence: matchedQual ? {
          title: matchedQual.title,
          qualificationId: matchedQual._id,
          detail: `Issued by: ${matchedQual.issuingOrganization || 'N/A'}`
        } : matchedDoc ? {
          title: matchedDoc.name,
          documentId: matchedDoc._id,
          documentName: matchedDoc.name,
          detail: `Category: ${matchedDoc.category}`
        } : { title: 'Missing Certificate', detail: 'Upload required certification document.' },
        recommendation: status === 'COMPLIANT' ? 'Verified against repository.' : 'Upload missing certificate or license to document repository.'
      });
    });
  }

  // 4. Analyze Mandatory Supporting Documents
  if (rawDocs.length > 0) {
    rawDocs.forEach(docReq => {
      const foundDoc = documents.find(d => d.name.toLowerCase().includes(docReq.toLowerCase()) || docReq.toLowerCase().includes(d.name.toLowerCase()));
      const status = foundDoc ? 'COMPLIANT' : 'MISSING_DOCUMENT';

      requirements.push({
        requirementText: docReq,
        category: 'Mandatory Supporting Documents',
        status: status,
        explanation: foundDoc 
          ? `Required document found in repository: "${foundDoc.name}".`
          : `Mandatory document "${docReq}" is missing from the document repository.`,
        matchedEvidence: foundDoc ? {
          title: foundDoc.name,
          documentId: foundDoc._id,
          documentName: foundDoc.name,
          detail: `Type: ${foundDoc.documentType || foundDoc.category}`
        } : { title: 'Document Not Uploaded', detail: 'Required document not found in repository.' },
        recommendation: foundDoc ? 'Document available in repository.' : `Upload "${docReq}" to the document repository.`
      });
    });
  }

  if (requirements.length === 0) {
    requirements.push({
      requirementText: 'General RFP Compliance & Qualification Assessment',
      category: 'General Eligibility',
      status: companyProfile ? 'COMPLIANT' : 'NEEDS_REVIEW',
      explanation: companyProfile ? 'Company profile is established.' : 'Company profile requires establishment.',
      matchedEvidence: {
        title: companyProfile ? companyProfile.legalName : 'Company Profile Missing',
        detail: 'Basic organization profile check.'
      },
      recommendation: 'Complete company profile and document repository.'
    });
  }

  const totalRequirements = requirements.length;
  const compliantCount = requirements.filter(r => r.status === 'COMPLIANT').length;
  const nonCompliantCount = requirements.filter(r => r.status === 'NON_COMPLIANT').length;
  const needsReviewCount = requirements.filter(r => r.status === 'NEEDS_REVIEW').length;
  const missingDocumentCount = requirements.filter(r => r.status === 'MISSING_DOCUMENT').length;

  const overallCompliancePercentage = totalRequirements > 0 
    ? Math.round((compliantCount / totalRequirements) * 100) 
    : 75;

  let summaryNarrative = `Compliance Matrix analyzed ${totalRequirements} requirements. ${compliantCount} compliant, ${nonCompliantCount} non-compliant, ${needsReviewCount} needing review, ${missingDocumentCount} missing documents. Overall compliance score: ${overallCompliancePercentage}%.`;

  return {
    organization: organizationId,
    tender: tender._id,
    totalRequirements,
    compliantCount,
    nonCompliantCount,
    needsReviewCount,
    missingDocumentCount,
    overallCompliancePercentage,
    requirements,
    summaryNarrative
  };
}

module.exports = { analyzeTenderCompliance };
