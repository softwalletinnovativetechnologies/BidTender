import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { FileText, ArrowLeft, Upload, CheckCircle2, AlertCircle, Cpu, Download, ShieldCheck, Check } from 'lucide-react';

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

  const [showExtractModal, setShowExtractModal] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [extracting, setExtracting] = useState(false);

  const [confirmForm, setConfirmForm] = useState({
    title: '',
    tenderNumber: '',
    issuingAgency: '',
    estimatedValue: 0,
    submissionDeadline: '',
    emd: 0,
    tenderFee: 0,
    status: 'Under Review'
  });

  useEffect(() => {
    fetchTenderDetails();
  }, [id]);

  const fetchTenderDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/tenders/${id}`);
      setTender(res.data);
      setDocuments(res.data.documents || []);

      if (res.data.extractedInfo) {
        const ei = res.data.extractedInfo;
        setConfirmForm({
          title: res.data.title || '',
          tenderNumber: res.data.tenderNumber || '',
          issuingAgency: ei.issuingAgency || res.data.issuingAgency || '',
          estimatedValue: ei.estimatedValue || res.data.estimatedValue?.amount || 0,
          submissionDeadline: ei.submissionDeadline ? ei.submissionDeadline.split('T')[0] : res.data.submissionDeadline?.split('T')[0] || '',
          emd: ei.emd || res.data.emd?.amount || 0,
          tenderFee: ei.tenderFee || res.data.tenderFee?.amount || 0,
          status: res.data.status || 'Under Review'
        });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to fetch tender details');
    } finally {
      setLoading(false);
    }
  };
