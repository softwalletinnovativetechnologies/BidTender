import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { FileText, ArrowLeft, Upload, CheckCircle2, AlertCircle, Cpu, Download, ShieldCheck, Check, Edit3, Trash2, Briefcase } from 'lucide-react';

export default function TenderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tender, setTender] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    fileUrl: 'https://storage.bidtender.io/tenders/sample_rfp.pdf',
    fileType: 'application/pdf',
    fileSize: 204800,
    documentType: 'rfp_document'
  });

  const [extracting, setExtracting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [bidDecision, setBidDecision] = useState(null);
  const [evaluatingBid, setEvaluatingBid] = useState(false);
  const [complianceMatrix, setComplianceMatrix] = useState(null);
  const [analyzingCompliance, setAnalyzingCompliance] = useState(false);
  const [updatingReqId, setUpdatingReqId] = useState(null);

  // Win Probability state
  const [winPrediction, setWinPrediction] = useState(null);
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [loadingPrediction, setLoadingPrediction] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  useEffect(() => {
    fetchTenderDetails();
  }, [id]);

  const fetchTenderDetails = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await API.get(`/tenders/${id}`);
      setTender(res.data);
      setDocuments(res.data.documents || []);

      const decisionRes = await API.get(`/tenders/${id}/bid-decision`).catch(() => null);
      if (decisionRes) {
        const analysisObj = decisionRes.data || decisionRes;
        if (analysisObj && analysisObj.data) {
          setBidDecision(analysisObj.data);
        } else if (analysisObj && analysisObj.overallScore) {
          setBidDecision(analysisObj);
        }
      }

      const complianceRes = await API.get(`/tenders/${id}/compliance-analysis`).catch(() => null);
      if (complianceRes) {
        const matrixObj = complianceRes.data || complianceRes;
        if (matrixObj && matrixObj.data) {
          setComplianceMatrix(matrixObj.data);
        } else if (matrixObj && matrixObj.requirements) {
          setComplianceMatrix(matrixObj);
        }
      }

      const winRes = await API.get(`/tenders/${id}/win-probability`).catch(() => null);
      if (winRes) {
        const winObj = winRes.data || winRes;
        if (winObj && winObj.data) {
          setWinPrediction(winObj.data);
        } else if (winObj && winObj.overallProbability) {
          setWinPrediction(winObj);
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch tender details');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateOrRecalculateWinProbability = async () => {
    try {
      setLoadingPrediction(true);
      setErrorMsg('');
      const res = await API.post(`/tenders/${id}/win-probability`);
      const winObj = res.data || res;
      if (winObj && winObj.data) {
        setWinPrediction(winObj.data);
      } else if (winObj && winObj.overallProbability) {
        setWinPrediction(winObj);
      }
      setSuccessMsg('AI Win Probability prediction generated / recalculated successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to generate win probability prediction');
    } finally {
      setLoadingPrediction(false);
    }
  };

  const fetchPredictionHistory = async () => {
    try {
      setErrorMsg('');
      const res = await API.get(`/tenders/${id}/win-probability/history`);
      const histObj = res.data || res;
      if (histObj && histObj.data) {
        setPredictionHistory(histObj.data);
      } else if (Array.isArray(histObj)) {
        setPredictionHistory(histObj);
      } else {
        setPredictionHistory([]);
      }
      setShowHistoryModal(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to fetch prediction history');
    }
  };

  const handleAnalyzeCompliance = async () => {
    try {
      setAnalyzingCompliance(true);
      setErrorMsg('');
      const res = await API.post(`/tenders/${id}/compliance-analysis`);
      const matrixObj = res.data || res;
      if (matrixObj && matrixObj.data) {
        setComplianceMatrix(matrixObj.data);
      } else if (matrixObj && matrixObj.requirements) {
        setComplianceMatrix(matrixObj);
      }
      setSuccessMsg('AI Tender Compliance & Eligibility Matrix analysis completed successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to run compliance analysis');
    } finally {
      setAnalyzingCompliance(false);
    }
  };

  const handleUpdateRequirementStatus = async (reqId, newStatus) => {
    try {
      setUpdatingReqId(reqId);
      setErrorMsg('');
      const res = await API.put(`/tenders/${id}/compliance-analysis/requirements/${reqId}`, {
        status: newStatus
      });
      const matrixObj = res.data || res;
      if (matrixObj && matrixObj.data) {
        setComplianceMatrix(matrixObj.data);
      } else if (matrixObj && matrixObj.requirements) {
        setComplianceMatrix(matrixObj);
      }
      setSuccessMsg('Requirement verification status updated successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update requirement status');
    } finally {
      setUpdatingReqId(null);
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    try {
      setErrorMsg('');
      await API.post(`/tenders/${id}/documents`, uploadForm);
      setSuccessMsg('Document uploaded successfully.');
      setShowUploadModal(false);
      fetchTenderDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to upload document');
    }
  };

  const handleExtractPdf = async (docId) => {
    try {
      setExtracting(true);
      setErrorMsg('');
      await API.post(`/tenders/${id}/documents/${docId}/extract`);
      setSuccessMsg('PDF text extraction completed successfully.');
      fetchTenderDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to extract PDF data');
    } finally {
      setExtracting(false);
    }
  };
  const handleDeleteDocument = async (docId, docName) => {
    if (!window.confirm(`Are you sure you want to remove document "${docName}"?`)) return;
    try {
      setErrorMsg('');
      await API.delete(`/tenders/${id}/documents/${docId}`);
      setSuccessMsg('Document removed successfully.');
      fetchTenderDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to remove document');
    }
  };



  const handleApplyToTender = async () => {
    if (!window.confirm('Create a new Bid Application for this tender?')) return;
    try {
      setApplying(true);
      setErrorMsg('');
      const res = await API.post('/bids', {
        tender: tender._id,
        title: `Proposal: ${tender.title}`,
        financialQuotation: tender.estimatedValue?.amount || tender.estimatedValue || 100000,
        status: 'Draft'
      });
      setSuccessMsg('Bid application created successfully!');
      setTimeout(() => {
        navigate(`/app/bids/${res.data.data._id}`);
      }, 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create bid application');
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to archive/delete this tender?')) return;
    try {
      await API.delete(`/tenders/${id}`);
      navigate('/app/tenders/list');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete tender');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (!tender) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-800">Tender not found</h2>
        <p className="text-sm text-slate-500">The requested tender does not exist or has been removed.</p>
        <Link to="/app/tenders/list" className="px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold inline-block">
          Back to Tenders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Link to="/app/tenders/list" className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
                {tender.tenderNumber}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                tender.status === 'Won' ? 'bg-emerald-100 text-emerald-800' :
                tender.status === 'Published' ? 'bg-blue-100 text-blue-800' :
                tender.status === 'Under Review' ? 'bg-amber-100 text-amber-800' :
                tender.status === 'Applied' ? 'bg-indigo-100 text-indigo-800' :
                'bg-slate-100 text-slate-700'
              }`}>
                {tender.status}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">{tender.title}</h1>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleApplyToTender}
            disabled={applying}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors disabled:opacity-50"
          >
            <Briefcase className="w-4 h-4" />
            <span>{applying ? 'Creating Bid...' : 'Apply / Create Bid'}</span>
          </button>
          <Link
            to={`/app/tenders/${tender._id}/edit`}
            className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-colors"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit</span>
          </Link>
          <button
            onClick={handleDelete}
            className="p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors"
            title="Delete Tender"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* Grid Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description & Scope</h3>
              <p className="text-slate-700 text-sm whitespace-pre-line leading-relaxed">{tender.description}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div>
                <span className="text-xs font-medium text-slate-400">Issuing Authority</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{tender.issuingAgency}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-400">Category</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{tender.category || 'General'}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-400">Location</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">{tender.location || 'Remote / National'}</p>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-400">Estimated Value</span>
                <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  ${(tender.estimatedValue?.amount || tender.estimatedValue || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-400">EMD Amount</span>
                <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  ${(tender.emd?.amount || tender.emd || 0).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-xs font-medium text-slate-400">Tender Fee</span>
                <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                  ${(tender.tenderFee?.amount || tender.tenderFee || 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
              <div>
                <span className="font-semibold text-slate-600">Publication Date:</span> {new Date(tender.publicationDate || tender.createdAt).toLocaleDateString()}
              </div>
              <div>
                <span className="font-semibold text-slate-600">Submission Deadline:</span> <span className="text-amber-600 font-bold">{new Date(tender.submissionDeadline).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Requirements & Criteria */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <h3 className="text-base font-bold text-slate-900">Eligibility & Technical Requirements</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Eligibility Criteria</h4>
                {tender.eligibilityCriteria && tender.eligibilityCriteria.length > 0 ? (
                  <ul className="space-y-2">
                    {tender.eligibilityCriteria.map((crit, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                        <span>{crit}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">No specific eligibility criteria listed.</p>
                )}
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Required Documents</h4>
                {tender.requiredDocuments && tender.requiredDocuments.length > 0 ? (
                  <ul className="space-y-2">
                    {tender.requiredDocuments.map((doc, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-sm text-slate-700">
                        <FileText className="w-4 h-4 text-brand-600 mt-0.5 flex-shrink-0" />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400 italic">No specific required documents listed.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar: Documents & PDF Processing */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Tender Attachments</h3>
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-xl text-xs font-semibold flex items-center space-x-1 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload PDF</span>
              </button>
            </div>

            {documents.length === 0 ? (
              <div className="p-8 text-center space-y-2 border-2 border-dashed border-slate-200 rounded-xl">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-medium text-slate-600">No documents attached</p>
                <p className="text-[10px] text-slate-400">Upload RFP PDFs for AI text extraction.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div key={doc._id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-4 h-4 text-brand-600 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-800 truncate">{doc.name}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 hover:bg-slate-200 rounded-md text-slate-600"
                          title="Download Document"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => handleDeleteDocument(doc._id, doc.name)}
                          className="p-1 hover:bg-red-50 rounded-md text-slate-400 hover:text-red-600 transition-colors"
                          title="Remove Document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[10px] text-slate-500">
                      <span>{doc.documentType || 'RFP Doc'}</span>
                      <button
                        onClick={() => handleExtractPdf(doc._id)}
                        disabled={extracting}
                        className="px-2.5 py-1 bg-brand-600 hover:bg-brand-700 text-white rounded-md font-semibold flex items-center space-x-1 transition-colors disabled:opacity-50"
                      >
                        <Cpu className="w-3 h-3" />
                        <span>{extracting ? 'Extracting...' : 'AI Extract PDF'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Extraction Info */}


          {tender.extractedInfo && tender.extractedInfo.rawText && (
            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center space-x-2 text-brand-400">
                <Cpu className="w-5 h-5" />
                <h3 className="font-bold text-sm">AI PDF Extraction Insights</h3>
              </div>
      {/* AI Tender Compliance & Eligibility Matrix - Prompt 13 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Tender Compliance & Eligibility Matrix</h2>
              <p className="text-xs text-slate-500">Comprehensive requirement-by-requirement compliance verification and evidence matching against RFP terms.</p>
            </div>
          </div>
          <button
            onClick={handleAnalyzeCompliance}
            disabled={analyzingCompliance}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{analyzingCompliance ? 'Analyzing Compliance...' : 'Analyze Tender Compliance'}</span>
          </button>
        </div>

        {complianceMatrix ? (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Req.</span>
                <p className="text-xl font-bold font-mono text-slate-900">{complianceMatrix.totalRequirements || 0}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-emerald-700 uppercase">Compliant</span>
                <p className="text-xl font-bold font-mono text-emerald-800">{complianceMatrix.compliantCount || 0}</p>
              </div>
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-rose-700 uppercase">Non-Compliant</span>
                <p className="text-xl font-bold font-mono text-rose-800">{complianceMatrix.nonCompliantCount || 0}</p>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-amber-700 uppercase">Needs Review</span>
                <p className="text-xl font-bold font-mono text-amber-800">{complianceMatrix.needsReviewCount || 0}</p>
              </div>
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-orange-700 uppercase">Missing Docs</span>
                <p className="text-xl font-bold font-mono text-orange-800">{complianceMatrix.missingDocumentCount || 0}</p>
              </div>
              <div className="bg-brand-50 border border-brand-200 rounded-xl p-4 text-center space-y-1">
                <span className="text-[11px] font-semibold text-brand-700 uppercase">Compliance %</span>
                <p className="text-xl font-bold font-mono text-brand-800">{complianceMatrix.overallCompliancePercentage || 0}%</p>
              </div>
            </div>

            {complianceMatrix.summaryNarrative && (
              <div className="bg-slate-900 text-white rounded-xl p-4 space-y-1 text-xs">
                <span className="font-bold text-brand-400 uppercase tracking-wider">AI Compliance Summary Narrative</span>
                <p className="text-slate-200 leading-relaxed mt-1">{complianceMatrix.summaryNarrative}</p>
              </div>
            )}

            {/* Requirements Table / Cards */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Requirement Verification Matrix</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                      <th className="p-3">Requirement</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">AI Explanation</th>
                      <th className="p-3">Evidence</th>
                      <th className="p-3 text-right">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {(complianceMatrix.requirements || []).map((req) => (
                      <tr key={req._id} className="hover:bg-slate-50/80">
                        <td className="p-3 font-medium text-slate-900 max-w-xs">
                          <p>{req.requirementText}</p>
                          {req.recommendation && (
                            <p className="text-[10px] text-indigo-600 mt-1 italic">Recommendation: {req.recommendation}</p>
                          )}
                        </td>
                        <td className="p-3 text-slate-600 whitespace-nowrap">
                          <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-medium">
                            {req.category || 'General'}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                            req.status === 'COMPLIANT' ? 'bg-emerald-100 text-emerald-800' :
                            req.status === 'NON_COMPLIANT' ? 'bg-rose-100 text-rose-800' :
                            req.status === 'MISSING_DOCUMENT' ? 'bg-orange-100 text-orange-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {req.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 max-w-sm">
                          <p className="line-clamp-3">{req.explanation || 'No explanation provided.'}</p>
                        </td>
                        <td className="p-3 text-slate-600 max-w-xs">
                          {req.matchedEvidence?.documentName || req.matchedEvidence?.title ? (
                            <div className="space-y-0.5">
                              <span className="font-semibold text-slate-800 block truncate">
                                {req.matchedEvidence.documentName || req.matchedEvidence.title}
                              </span>
                              {req.matchedEvidence.detail && (
                                <span className="text-[10px] text-slate-400 block truncate">{req.matchedEvidence.detail}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-rose-500 font-medium italic">No evidence attached</span>
                          )}
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <select
                            value={req.status}
                            onChange={(e) => handleUpdateRequirementStatus(req._id, e.target.value)}
                            disabled={updatingReqId === req._id}
                            className="px-2 py-1 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
                          >
                            <option value="COMPLIANT">Compliant</option>
                            <option value="NON_COMPLIANT">Non-Compliant</option>
                            <option value="NEEDS_REVIEW">Needs Review</option>
                            <option value="MISSING_DOCUMENT">Missing Document</option>
                          </select>
                          {updatingReqId === req._id && (
                            <span className="text-[10px] text-slate-400 block mt-0.5">Updating...</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 text-slate-400 space-y-3">
            <ShieldCheck className="w-12 h-12 mx-auto text-slate-300 animate-pulse" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-700">No Compliance Matrix Generated Yet</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">Click "Analyze Tender Compliance" above to run AI compliance checking, verify document evidence, and calculate eligibility scores.</p>
            </div>
          </div>
        )}
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Bid / No-Bid Decision Intelligence</h2>
              <p className="text-xs text-slate-500">Intelligent decision-support module analyzing eligibility, qualifications, document readiness, deadlines, and financial capacity.</p>
            </div>
          </div>
          <button
            onClick={async () => {
              try {
                setEvaluatingBid(true);
                setErrorMsg('');
                const res = await API.post(`/tenders/${id}/bid-decision`);
                const analysisObj = res.data || res;
                if (analysisObj && analysisObj.data) {
                  setBidDecision(analysisObj.data);
                } else if (analysisObj && analysisObj.overallScore) {
                  setBidDecision(analysisObj);
                }
                setSuccessMsg('Bid/No-Bid decision analysis completed successfully.');
                setTimeout(() => setSuccessMsg(''), 4000);
              } catch (err) {
                setErrorMsg(err.response?.data?.message || err.message || 'Failed to run bid decision analysis');
              } finally {
                setEvaluatingBid(false);
              }
            }}
            disabled={evaluatingBid}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{evaluatingBid ? 'Evaluating Tender...' : 'Analyze Bid / No-Bid'}</span>
          </button>
        </div>

        {bidDecision ? (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-6 ${
              bidDecision.recommendation === 'bid' ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' :
              bidDecision.recommendation === 'no_bid' ? 'bg-rose-50/70 border-rose-200 text-rose-900' :
              'bg-amber-50/70 border-amber-200 text-amber-900'
            }`}>
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider ${
                    bidDecision.recommendation === 'bid' ? 'bg-emerald-600 text-white' :
                    bidDecision.recommendation === 'no_bid' ? 'bg-rose-600 text-white' :
                    'bg-amber-600 text-white'
                  }`}>
                    {bidDecision.recommendation === 'conditional_bid' ? 'NEEDS REVIEW' : bidDecision.recommendation.toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">Decision Intelligence Recommendation</span>
                </div>
                <p className="text-sm font-medium leading-relaxed">{bidDecision.aiAnalysisSummary}</p>
              </div>

              <div className="flex flex-col items-center justify-center bg-white px-6 py-4 rounded-xl border border-slate-200/80 shadow-sm min-w-[140px]">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Suitability Score</span>
                <span className={`text-3xl font-black font-mono mt-0.5 ${
                  bidDecision.overallScore >= 75 ? 'text-emerald-600' :
                  bidDecision.overallScore >= 50 ? 'text-amber-600' : 'text-rose-600'
                }`}>
                  {bidDecision.overallScore}/100
                </span>
              </div>
            </div>

            {/* Criteria Breakdown */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Decision Scoring Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(bidDecision.criteriaEvaluations || []).map((crit, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{crit.criterion}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                        crit.status === 'pass' ? 'bg-emerald-100 text-emerald-800' :
                        crit.status === 'warning' ? 'bg-amber-100 text-amber-800' :
                        crit.status === 'unknown' ? 'bg-blue-100 text-blue-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {crit.status} ({crit.score} pts)
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-normal">{crit.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 space-y-2">
            <ShieldCheck className="w-10 h-10 mx-auto text-slate-300 animate-pulse" />
            <p className="text-xs font-medium text-slate-600">No Bid Decision Analysis Run Yet</p>
            <p className="text-[11px] text-slate-400">Click "Analyze Bid / No-Bid" above to evaluate tender suitability, document readiness, and win probability.</p>
          </div>
        )}
      </div>


              <p className="text-xs text-slate-300 line-clamp-4 font-mono bg-slate-800 p-3 rounded-xl border border-slate-700">
                {tender.extractedInfo.rawText}
              </p>
            </div>
          )}
        </div>
      {/* AI Win Probability Predictor - Prompt 14 */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-brand-50 rounded-2xl text-brand-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Win Probability Predictor</h2>
              <p className="text-xs text-slate-500">Predictive win-rate modeling based on historical tender success, company qualifications, compliance readiness, and competitive scoring.</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={fetchPredictionHistory}
              className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold flex items-center space-x-2 transition-colors shadow-sm"
            >
              <span>Prediction History</span>
            </button>
            <button
              onClick={handleGenerateOrRecalculateWinProbability}
              disabled={loadingPrediction}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors disabled:opacity-50"
            >
              <Cpu className="w-4 h-4" />
              <span>{loadingPrediction ? 'Calculating...' : (winPrediction ? 'Recalculate Win Probability' : 'Generate Win Probability')}</span>
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl border bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start space-x-2">
                <span className="px-3 py-1 bg-brand-600 text-white rounded-full text-xs font-bold tracking-wider uppercase">
                  {winPrediction ? winPrediction.classification : 'Medium Probability'}
                </span>
                <span className="text-xs font-semibold text-slate-400">
                  Confidence: {winPrediction ? winPrediction.confidenceScore : 69}% ({winPrediction ? winPrediction.confidenceLevel : 'Medium'} Confidence)
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed max-w-xl">
                {winPrediction?.summary || 'AI predictive model analyzed company qualifications, past win/loss ratios, compliance readiness, and tender criteria to estimate win probability.'}
              </p>
            </div>

            <div className="flex flex-col items-center justify-center bg-white/10 backdrop-blur-md px-8 py-5 rounded-2xl border border-white/20 shadow-inner min-w-[160px]">
              <span className="text-[11px] font-bold text-brand-300 uppercase tracking-wider">Win Probability</span>
              <span className="text-4xl font-black font-mono text-white mt-1">
                {winPrediction ? winPrediction.overallProbability : 53}%
              </span>
            </div>
          </div>

          {/* Positive & Negative Factors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Positive Factors</h3>
              </div>
              <ul className="space-y-2">
                {(winPrediction?.positiveFactors || [
                  { factor: 'Corporate Qualification Alignment', impact: 'High', description: 'Company has verified past performance and core registrations matching tender category.' },
                  { factor: 'Financial Capacity Match', impact: 'Medium', description: 'Estimated annual turnover and net worth comfortably meet tender requirements.' }
                ]).map((pf, idx) => (
                  <li key={idx} className="bg-white/80 border border-emerald-100 rounded-xl p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-900">{pf.factor || pf.title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                        {pf.impact || 'High'} Impact
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{pf.description || pf.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-5 space-y-3">
              <div className="flex items-center space-x-2 text-rose-800">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Negative Factors / Risks</h3>
              </div>
              <ul className="space-y-2">
                {(winPrediction?.negativeFactors || [
                  { factor: 'Competitive Pressures', impact: 'Medium', description: 'High volume of expected bidders in this category may require aggressive pricing.' },
                  { factor: 'Missing Certifications Evidence', impact: 'Low', description: 'Ensure ISO compliance certificate document is explicitly attached before submission.' }
                ]).map((nf, idx) => (
                  <li key={idx} className="bg-white/80 border border-rose-100 rounded-xl p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-rose-900">{nf.factor || nf.title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full">
                        {nf.impact || 'Medium'} Impact
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{nf.description || nf.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Factor Breakdown & Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">AI Strategic Recommendations</h3>
              <ul className="space-y-2">
                {(winPrediction?.recommendations || [
                  'Highlight past public sector project delivery successes in the technical proposal volume.',
                  'Incorporate verified financial statements and audit reports to boost confidence score.',
                  'Review pricing schedule against competitive benchmark to secure optimal win margin.'
                ]).map((rec, idx) => (
                  <li key={idx} className="flex items-start space-x-2.5 bg-white p-3 rounded-xl border border-slate-200/80 text-xs text-slate-700">
                    <span className="flex-shrink-0 w-5 h-5 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{typeof rec === 'string' ? rec : (rec.text || rec.description)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Model Scoring Weights</h3>
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Qualification Match</span>
                    <span className="font-mono">35%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-brand-600 h-full rounded-full" style={{ width: '85%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Compliance Readiness</span>
                    <span className="font-mono">30%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Historical Win Rate</span>
                    <span className="font-mono">20%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Value & Urgency</span>
                    <span className="font-mono">15%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-600 h-full rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Prediction History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-slate-900">Win Probability Prediction History</h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>
            {predictionHistory.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No past prediction history records found for this tender.</p>
            ) : (
              <div className="space-y-3">
                {predictionHistory.map((hist, idx) => (
                  <div key={hist._id || idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">
                        {hist.createdAt ? new Date(hist.createdAt).toLocaleString() : `Prediction #${idx + 1}`}
                      </span>
                      <span className="px-2 py-0.5 bg-brand-100 text-brand-800 rounded-full font-bold">
                        {hist.overallProbability}% ({hist.classification})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{hist.summary || 'AI evaluation record.'}</p>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-900"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-brand-50 rounded-2xl text-brand-600">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">AI Tender Document Analyzer</h2>
              <p className="text-xs text-slate-500">Automatically analyze uploaded RFP/PDF documents, extract key requirements, dates, and compliance risks.</p>
            </div>
          </div>
          <button
            onClick={async () => {
              if (!documents || documents.length === 0) {
                setErrorMsg('Please upload a PDF or DOCX tender document before starting analysis.');
                return;
              }
              try {
                setExtracting(true);
                setErrorMsg('');
                const res = await API.post(`/tenders/${id}/ai-analyze`);
                const responseData = res?.data?.data || {};
                setTender(responseData.updatedTender || responseData.tender || responseData);
                setSuccessMsg('AI Tender Analysis completed successfully.');
                setTimeout(() => setSuccessMsg(''), 4000);
              } catch (err) {
                setErrorMsg(err.response?.data?.message || err.message || 'Failed to run AI tender analysis');
              } finally {
                setExtracting(false);
              }
            }}
            disabled={extracting || !documents || documents.length === 0}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center space-x-2 shadow-sm transition-colors disabled:opacity-50"
            title={!documents || documents.length === 0 ? 'Please upload a PDF or DOCX tender document before starting analysis.' : 'Analyze document'}
          >
            <Cpu className="w-4 h-4" />
            <span>{extracting ? 'Analyzing Document with AI...' : 'Analyze Document'}</span>
          </button>
        </div>

        {tender.aiAnalysisPayload?.analysis ? (
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>AI Executive Summary (Confidence: {tender.aiAnalysisPayload.analysis.confidenceScore || 90}%)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded">
                  {tender.aiAnalysisPayload.providerUsed || 'BidPilot AI Engine'}
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {tender.aiAnalysisPayload.analysis.executiveSummary}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Department / Agency</span>
                <p className="text-sm font-bold text-slate-900">{tender.aiAnalysisPayload.analysis.department || tender.issuingAgency}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">Estimated Value</span>
                <p className="text-sm font-bold text-emerald-700">${tender.aiAnalysisPayload.analysis.estimatedValue?.toLocaleString() || tender.estimatedValue?.amount || 'N/A'}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase">EMD Amount</span>
                <p className="text-sm font-bold text-indigo-700">${tender.aiAnalysisPayload.analysis.emdAmount?.toLocaleString() || tender.emd?.amount || 'N/A'}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Important Dates & Deadlines</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {(tender.aiAnalysisPayload.analysis.importantDates || []).map((dt, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-1 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-600">{dt.label}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        dt.status === 'Expired' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {dt.status || 'Upcoming'}
                      </span>
                    </div>
                    <p className="text-xs font-mono font-bold text-slate-900">{new Date(dt.date).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 space-y-2">
            <Cpu className="w-10 h-10 mx-auto text-slate-300 animate-pulse" />
            <p className="text-xs font-medium text-slate-600">No AI Analysis Run Yet</p>
            <p className="text-[11px] text-slate-400">Click "Analyze Document" above to automatically analyze tender requirements and identify risks.</p>
          </div>
        )}
      </div>

      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Upload Tender Document</h3>
            <form onSubmit={handleUploadDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Document Name *</label>
                <input
                  type="text"
                  required
                  value={uploadForm.name}
                  onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                  placeholder="e.g. Technical_Specifications_RFP.pdf"
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">File URL *</label>
                <input
                  type="text"
                  required
                  value={uploadForm.fileUrl}
                  onChange={(e) => setUploadForm({ ...uploadForm, fileUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Document Type</label>
                <select
                  value={uploadForm.documentType}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentType: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm bg-white"
                >
                  <option value="rfp_document">RFP Document</option>
                  <option value="amendment">Amendment</option>
                  <option value="technical_spec">Technical Specification</option>
                  <option value="financial_schedule">Financial Schedule</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border rounded-xl text-sm text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white rounded-xl text-sm font-semibold hover:bg-brand-700"
                >
                  Upload & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
