import { useState } from 'react';
import AdminSidebar from '../../components/AdminSidebar';

const GenerateReports = () => {
  const [loading, setLoading] = useState(false);
  const [salesFilters, setSalesFilters] = useState({
    startDate: '',
    endDate: '',
  });
  const [usersFilters, setUsersFilters] = useState({
    role: '',
    status: '',
  });
  const [listingsFilters, setListingsFilters] = useState({
    type: '',
    status: '',
    startDate: '',
    endDate: '',
  });

  const downloadReport = async (type, format, filters = {}) => {
    try {
      setLoading(true);

      // Build query string
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const queryString = params.toString();

      // Make request with credentials to send cookies
      const url = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/admin/reports/${type}/${format}?${queryString}`;
      console.log('Downloading report from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include', // THIS IS CRUCIAL - sends cookies
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        
        // Handle 401 specifically
        if (response.status === 401) {
          alert('Authentication failed. Please try logging in again.');
          return;
        }
        
        throw new Error(`Failed to download report: ${response.status} ${errorText}`);
      }

      // Create blob and download
      const blob = await response.blob();
      console.log('Blob size:', blob.size);
      
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${type}-report-${Date.now()}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
      
      console.log('Download completed successfully');
    } catch (error) {
      console.error('Download error:', error);
      alert(`Failed to download report: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex">
      <AdminSidebar />

      <div className="flex-1 p-8 ml-64">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Generate Reports</h1>
            <p className="text-gray-400">Download detailed reports in PDF or Excel format</p>
          </div>

          {/* Sales Report Card */}
          <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">Sales Report</h2>
                <p className="text-sm text-gray-400">Revenue from product orders and animal sales</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-[#8ba888]/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-[#8ba888]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Start Date</label>
                <input
                  type="date"
                  value={salesFilters.startDate}
                  onChange={(e) => setSalesFilters({ ...salesFilters, startDate: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">End Date</label>
                <input
                  type="date"
                  value={salesFilters.endDate}
                  onChange={(e) => setSalesFilters({ ...salesFilters, endDate: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                />
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => downloadReport('sales', 'pdf', salesFilters)}
                disabled={loading}
                className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Download PDF
              </button>
              <button
                onClick={() => downloadReport('sales', 'excel', salesFilters)}
                disabled={loading}
                className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Excel
              </button>
            </div>
          </div>

          {/* Users Report Card */}
          <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">Users Report</h2>
                <p className="text-sm text-gray-400">All registered users with their details</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Role</label>
                <select
                  value={usersFilters.role}
                  onChange={(e) => setUsersFilters({ ...usersFilters, role: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                >
                  <option value="">All Roles</option>
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller</option>
                  <option value="vendor">Vendor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Status</label>
                <select
                  value={usersFilters.status}
                  onChange={(e) => setUsersFilters({ ...usersFilters, status: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="banned">Banned</option>
                </select>
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => downloadReport('users', 'pdf', usersFilters)}
                disabled={loading}
                className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Download PDF
              </button>
              <button
                onClick={() => downloadReport('users', 'excel', usersFilters)}
                disabled={loading}
                className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Excel
              </button>
            </div>
          </div>

          {/* Listings Report Card */}
          <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold text-white mb-2">Listings Report</h2>
                <p className="text-sm text-gray-400">All animal listings with seller information</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-[#99744A]/10 flex items-center justify-center">
                <svg className="w-6 h-6 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Type</label>
                <select
                  value={listingsFilters.type}
                  onChange={(e) => setListingsFilters({ ...listingsFilters, type: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                >
                  <option value="">All Types</option>
                  <option value="animals">Animals</option>
                  <option value="products">Products</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Status (Animals only)</label>
                <select
                  value={listingsFilters.status}
                  onChange={(e) => setListingsFilters({ ...listingsFilters, status: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                >
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="sold">Sold</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Start Date</label>
                <input
                  type="date"
                  value={listingsFilters.startDate}
                  onChange={(e) => setListingsFilters({ ...listingsFilters, startDate: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">End Date</label>
                <input
                  type="date"
                  value={listingsFilters.endDate}
                  onChange={(e) => setListingsFilters({ ...listingsFilters, endDate: e.target.value })}
                  className="w-full bg-[#0d0d0d] border border-white/10 rounded-lg px-4 py-2 text-white"
                />
              </div>
            </div>

            {/* Download Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => downloadReport('listings', 'pdf', listingsFilters)}
                disabled={loading}
                className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Download PDF
              </button>
              <button
                onClick={() => downloadReport('listings', 'excel', listingsFilters)}
                disabled={loading}
                className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Excel
              </button>
            </div>
          </div>

          {loading && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#99744A]"></div>
                  <p className="text-white">Generating report...</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GenerateReports;
