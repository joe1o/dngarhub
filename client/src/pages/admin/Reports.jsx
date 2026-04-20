import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, resolved, dismissed
  const [actionLoading, setActionLoading] = useState(null);
  const [detailModal, setDetailModal] = useState({ show: false, report: null });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/admin/reports');
      if (response.data.success) {
        setReports(response.data.reports);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      alert(error.response?.data?.message || 'Error loading reports');
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (reportId) => {
    if (!confirm('Mark this report as resolved?')) return;

    try {
      setActionLoading(reportId);
      const response = await api.put(`/api/admin/reports/${reportId}/resolve`);

      if (response.data.success) {
        alert('Report marked as resolved');
        fetchReports();
      }
    } catch (error) {
      console.error('Error resolving report:', error);
      alert(error.response?.data?.message || 'Failed to resolve report');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDismiss = async (reportId) => {
    if (!confirm('Dismiss this report?')) return;

    try {
      setActionLoading(reportId);
      const response = await api.put(`/api/admin/reports/${reportId}/dismiss`);

      if (response.data.success) {
        alert('Report dismissed');
        fetchReports();
      }
    } catch (error) {
      console.error('Error dismissing report:', error);
      alert(error.response?.data?.message || 'Failed to dismiss report');
    } finally {
      setActionLoading(null);
    }
  };

  const openDetailModal = (report) => {
    setDetailModal({ show: true, report });
  };

  const closeDetailModal = () => {
    setDetailModal({ show: false, report: null });
  };

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20';
      case 'resolved': return 'bg-green-500/20 text-green-400 border-green-500/20';
      case 'dismissed': return 'bg-gray-500/20 text-gray-400 border-gray-500/20';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/20';
    }
  };

  const getItemTypeColor = (type) => {
    switch (type) {
      case 'animal': return 'bg-[#99744A]/20 text-[#99744A]';
      case 'user': return 'bg-blue-500/20 text-blue-400';
      case 'product': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar />
      
      <div className="flex-1 ml-20 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Reports & Complaints</h1>
          <p className="text-gray-400">Manage user reports and take action</p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {['all', 'pending', 'resolved', 'dismissed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                filter === status
                  ? 'bg-[#99744A] text-white'
                  : 'bg-[#1c1c1c] text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {status !== 'all' && (
                <span className="ml-2 text-sm opacity-70">
                  ({reports.filter(r => r.status === status).length})
                </span>
              )}
              {status === 'all' && (
                <span className="ml-2 text-sm opacity-70">({reports.length})</span>
              )}
            </button>
          ))}
        </div>

        {/* Reports List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-[#1a1a1a] rounded-lg p-12 border border-white/5 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-gray-400 text-lg">No reports found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <div key={report._id} className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getItemTypeColor(report.itemType)}`}>
                        {report.itemType}
                      </span>
                      <span className={`px-3 py-1 rounded border text-xs font-medium ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-white mb-2">
                      Report #{report._id.slice(-6)}
                    </h3>
                    
                    <p className="text-gray-400 text-sm mb-3">
                      <span className="font-medium text-white">Reason:</span> {report.reason}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span>Reporter: {report.reporter?.name || 'Anonymous'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => openDetailModal(report)}
                      className="px-4 py-2 bg-[#99744A]/20 text-[#99744A] rounded-lg text-sm font-medium hover:bg-[#99744A]/30 transition-colors"
                    >
                      View Details
                    </button>
                    
                    {report.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleResolve(report._id)}
                          disabled={actionLoading === report._id}
                          className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/30 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === report._id ? '...' : 'Resolve'}
                        </button>
                        <button
                          onClick={() => handleDismiss(report._id)}
                          disabled={actionLoading === report._id}
                          className="px-4 py-2 bg-gray-500/20 text-gray-400 rounded-lg text-sm font-medium hover:bg-gray-500/30 transition-colors disabled:opacity-50"
                        >
                          {actionLoading === report._id ? '...' : 'Dismiss'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Pending Reports</p>
            <p className="text-2xl font-bold text-yellow-400">{reports.filter(r => r.status === 'pending').length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Resolved</p>
            <p className="text-2xl font-bold text-green-400">{reports.filter(r => r.status === 'resolved').length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Dismissed</p>
            <p className="text-2xl font-bold text-gray-400">{reports.filter(r => r.status === 'dismissed').length}</p>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {detailModal.show && detailModal.report && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/10">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Report Details</h2>
                <button
                  onClick={closeDetailModal}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Report ID</p>
                  <p className="text-white font-mono">#{detailModal.report._id}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Type</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getItemTypeColor(detailModal.report.itemType)}`}>
                    {detailModal.report.itemType}
                  </span>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Status</p>
                  <span className={`px-3 py-1 rounded border text-xs font-medium ${getStatusColor(detailModal.report.status)}`}>
                    {detailModal.report.status}
                  </span>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Reason</p>
                  <p className="text-white">{detailModal.report.reason}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Reporter</p>
                  <p className="text-white">{detailModal.report.reporter?.name || 'Anonymous'}</p>
                  <p className="text-gray-400 text-sm">{detailModal.report.reporter?.email || 'N/A'}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Reported Item ID</p>
                  <p className="text-white font-mono">{detailModal.report.reportedItem}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm mb-1">Date Reported</p>
                  <p className="text-white">{new Date(detailModal.report.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end">
                {detailModal.report.status === 'pending' && (
                  <>
                    <button
                      onClick={() => {
                        handleResolve(detailModal.report._id);
                        closeDetailModal();
                      }}
                      className="px-6 py-2 bg-green-500/20 text-green-400 rounded-lg font-medium hover:bg-green-500/30 transition-colors"
                    >
                      Resolve
                    </button>
                    <button
                      onClick={() => {
                        handleDismiss(detailModal.report._id);
                        closeDetailModal();
                      }}
                      className="px-6 py-2 bg-gray-500/20 text-gray-400 rounded-lg font-medium hover:bg-gray-500/30 transition-colors"
                    >
                      Dismiss
                    </button>
                  </>
                )}
                <button
                  onClick={closeDetailModal}
                  className="px-6 py-2 bg-white/5 text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
