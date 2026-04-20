import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const BuyerNavbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    itemType: 'user',
    reportedItem: '',
    reason: ''
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
    }
    setShowSearchModal(false);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert('Please login to submit a report');
      navigate('/login');
      return;
    }

    if (!reportData.reason.trim()) {
      alert('Please provide a reason for the report');
      return;
    }

    try {
      const response = await api.post('/api/reports', reportData);

      if (response.data.success) {
        alert('Report submitted successfully! Our team will review it.');
        setShowReportModal(false);
        setReportData({
          itemType: 'user',
          reportedItem: '',
          reason: ''
        });
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert(error.response?.data?.message || 'Failed to submit report');
    }
  };

  return (
    <>
      {/* Transparent Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#1a1f15]/60 backdrop-blur-md border-b border-white/5">
        <div className="max-w-[95%] mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left - Navigation Links */}
          <div className="flex-1 flex items-center gap-6">
            <Link to="/orders" className="text-white text-xs uppercase tracking-wider hover:text-[#99744A] transition-colors">
              My Orders
            </Link>
            <Link to="/mandis" className="text-white text-xs uppercase tracking-wider hover:text-[#99744A] transition-colors">
              Mandis
            </Link>
            <button 
              onClick={() => setShowReportModal(true)}
              className="text-white text-xs uppercase tracking-wider hover:text-[#99744A] transition-colors"
            >
              Report
            </button>
          </div>

          {/* Center - Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="/logo.svg" 
              alt="DngarHub Logo" 
              className="w-10 h-10 object-contain"
            />
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#99744A] to-[#7d5f3d] items-center justify-center shadow-lg hidden">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C10.34 2 9 3.34 9 5s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm7 6c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zM5 8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm7 6c-3.31 0-6 2.69-6 6v2h12v-2c0-3.31-2.69-6-6-6z"/>
              </svg>
            </div>
            <span className="text-white text-xl font-bold tracking-wider">DngarHub</span>
          </Link>

          {/* Right - Icons */}
          <div className="flex-1 flex items-center justify-end gap-6">
            <button
              onClick={() => setShowSearchModal(true)}
              className="text-white hover:text-[#99744A] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <Link to="/favorites" className="text-white hover:text-[#99744A] transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </Link>

            <Link to="/cart" className="text-white hover:text-[#99744A] transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </Link>

            <Link to="/chat" className="text-white hover:text-[#99744A] transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </Link>

            <Link to={isAuthenticated ? "/account" : "/login"} className="text-white hover:text-[#99744A] transition-colors text-xs uppercase tracking-wider">
              MY ACCOUNT
            </Link>
          </div>
        </div>
      </nav>

      {/* Search Modal */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-start justify-center pt-32">
          <div className="bg-[#1c1c1c] rounded-lg p-8 max-w-2xl w-full mx-4 border border-white/10">
            <form onSubmit={handleSearch} className="flex gap-3 mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search animals, products..."
                className="flex-1 px-6 py-4 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="px-8 py-4 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
              >
                Search
              </button>
            </form>
            <button
              onClick={() => setShowSearchModal(false)}
              className="text-gray-400 hover:text-white text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1c1c1c] rounded-lg p-8 max-w-2xl w-full border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Submit Report</h2>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Report Type
                </label>
                <select
                  value={reportData.itemType}
                  onChange={(e) => setReportData({ ...reportData, itemType: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
                >
                  <option value="user">User/Seller Issue</option>
                  <option value="animal">Animal Listing Issue</option>
                  <option value="product">Product Listing Issue</option>
                  <option value="support">Contact Support</option>
                </select>
              </div>

              {reportData.itemType !== 'support' && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Item ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={reportData.reportedItem}
                    onChange={(e) => setReportData({ ...reportData, reportedItem: e.target.value })}
                    placeholder="Paste the ID of the user/listing if applicable"
                    className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  {reportData.itemType === 'support' ? 'Message' : 'Reason for Report'} <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={reportData.reason}
                  onChange={(e) => setReportData({ ...reportData, reason: e.target.value })}
                  placeholder={reportData.itemType === 'support' 
                    ? "Describe your issue or question. We'll get back to you via email." 
                    : "Please describe the issue in detail..."}
                  rows={6}
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none resize-none"
                  required
                />
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                <p className="text-blue-400 text-sm flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span>
                    {reportData.itemType === 'support' 
                      ? 'Our support team will review your message and respond via email within 24-48 hours.'
                      : 'Our admin team will review your report and take appropriate action. All reports are confidential.'}
                  </span>
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-6 py-3 bg-white/5 text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default BuyerNavbar;
