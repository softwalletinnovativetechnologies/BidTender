const CompanyProfile = require('../models/CompanyProfile');
const Qualification = require('../models/Qualification');
const Document = require('../models/Document');
const BidApplication = require('../models/BidApplication');
const TenderComplianceMatrix = require('../models/TenderComplianceMatrix');

async function calculateWinProbability(tender, organizationId) {
  const profile = await CompanyProfile.findOne({ organization: organizationId, isDeleted: false });
  const quals = await Qualification.find({ organization: organizationId, isDeleted: false });
  const docs = await Document.find({ organization: organizationId, isDeleted: false });
  const bids = await BidApplication.find({ organization: organizationId, isDeleted: false });
  const matrix = await TenderComplianceMatrix.findOne({ tender: tender._id, organization: organizationId, isDeleted: false });

  const pos = [];
  const neg = [];
  const recs = [];

  let score = 0; let maxScore = 0;
  let conf = 0; let maxConf = 0;

  // 1. Experience (20%)
  maxScore += 20; maxConf += 20;
  const qCount = quals.length;
  const expScore = qCount >= 3 ? 20 : qCount >= 1 ? 12 : 3;
  conf += qCount >= 2 ? 20 : 10;
  if (expScore >= 12) pos.push({ factor: 'Strong Qualifications', impact: 'positive', weight: expScore, description: `${qCount} verified qualifications.` });
  else { neg.push({ factor: 'Limited Qualifications', impact: 'negative', weight: expScore, description: 'Few qualifications found.' }); recs.push('Upload project portfolio.'); }
  score += expScore;

  // 2. Compliance (20%)
  maxScore += 20; maxConf += 20;
  let techScore = 12; conf += 15;
  if (matrix && matrix.totalRequirements > 0) {
    const compPct = matrix.overallCompliancePercentage || 0;
    techScore = Math.round((compPct / 100) * 20);
    if (compPct >= 80) pos.push({ factor: 'High Compliance', impact: 'positive', weight: techScore, description: `${compPct}% compliance.` });
    else { neg.push({ factor: 'Unmet Requirements', impact: 'negative', weight: techScore, description: `${compPct}% compliance.` }); recs.push('Address compliance matrix items.'); }
  } else {
    pos.push({ factor: 'Standard Eligibility', impact: 'positive', weight: 12, description: 'Standard criteria evaluation.' });
    recs.push('Run Compliance Matrix analysis.');
  }
  score += techScore;

  // 3. Financials (15%)
  maxScore += 15; maxConf += 15;
  const rev = profile?.annualRevenue || 0;
  const finScore = rev > 0 ? 15 : 7;
  conf += rev > 0 ? 15 : 6;
  if (rev > 0) pos.push({ factor: 'Robust Financials', impact: 'positive', weight: 15, description: `Revenue $${rev.toLocaleString()}` });
  else { neg.push({ factor: 'Unverified Financials', impact: 'negative', weight: 7, description: 'Revenue not populated.' }); recs.push('Update company financials.'); }
  score += finScore;

  // 4. History (15%)
  maxScore += 15; maxConf += 15;
  const bCount = bids.length;
  const histScore = bCount > 0 ? 14 : 9;
  conf += bCount > 0 ? 15 : 8;
  pos.push({ factor: bCount > 0 ? 'Active Bid History' : 'New User', impact: 'positive', weight: histScore, description: `${bCount} bids tracked.` });
  score += histScore;

  // 5. Documents (15%)
  maxScore += 15; maxConf += 15;
  const dCount = docs.length;
  const docScore = dCount >= 3 ? 15 : dCount >= 1 ? 10 : 4;
  conf += dCount >= 2 ? 15 : 8;
  if (dCount >= 2) pos.push({ factor: 'Documents Available', impact: 'positive', weight: docScore, description: `${dCount} documents in repository.` });
  else { neg.push({ factor: 'Missing Documents', impact: 'negative', weight: 4, description: 'Few documents available.' }); recs.push('Upload compliance documents.'); }
  score += docScore;

  // 6. Bid Prep (10%)
  maxScore += 10; maxConf += 10;
  const activeBid = bids.find(b => String(b.tender) === String(tender._id) && b.isDeleted !== true);
  const prepScore = activeBid ? Math.round(((activeBid.completionPercentage || 0) / 100) * 10) : 5;
  conf += activeBid ? 10 : 5;
  if (activeBid) pos.push({ factor: 'Active Workspace', impact: 'positive', weight: prepScore, description: `Completion: ${activeBid.completionPercentage || 0}%` });
  else { neg.push({ factor: 'No Bid Workspace', impact: 'negative', weight: 5, description: 'No formal bid created.' }); recs.push('Create Bid Application workspace.'); }
  score += prepScore;

  // 7. Category (5%)
  maxScore += 5; maxConf += 5;
  score += 5; conf += 5;
  pos.push({ factor: 'Category Alignment', impact: 'positive', weight: 5, description: `Category "${tender.category || 'General'}" aligned.` });

  const rawProb = maxScore > 0 ? Math.round((score / maxScore) * 100) : 65;
  const overallProbability = Math.max(15, Math.min(95, rawProb));
  const classification = overallProbability >= 70 ? 'High Probability' : overallProbability >= 40 ? 'Medium Probability' : 'Low Probability';
  const confScore = maxConf > 0 ? Math.round((conf / maxConf) * 100) : 75;
  const confidenceLevel = confScore >= 80 ? 'High' : confScore >= 50 ? 'Medium' : 'Low';

  if (recs.length === 0) recs.push('Maintain proposal quality and submit ahead of deadline.');

  return {
    organization: organizationId,
    tender: tender._id,
    overallProbability,
    classification,
    confidenceLevel,
    confidenceScore: confScore,
    positiveFactors: pos,
    negativeFactors: neg,
    recommendations: Array.from(new Set(recs)),
    factorBreakdown: {
      companyExperienceScore: expScore,
      technicalEligibilityScore: techScore,
      financialCapacityScore: finScore,
      biddingHistoryScore: histScore,
      documentCompletenessScore: docScore,
      bidPreparationScore: prepScore,
      competitionFactorScore: 5
    }
  };
}

module.exports = { calculateWinProbability };
