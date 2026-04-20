import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import AdminSidebar from '../../components/AdminSidebar';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [pendingListings, setPendingListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectModal, setRejectModal] = useState({ show: false, listingId: null, reason: '' });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, pendingRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/pending-listings')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      if (pendingRes.data.success) {
        setPendingListings(pendingRes.data.animals);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 403) {
        alert('Access denied. Admin privileges required.');
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (listingId) => {
    if (!confirm('Are you sure you want to approve this listing?')) return;

    try {
      setActionLoading(listingId);
      const response = await api.put(`/api/admin/approve/${listingId}`);

      if (response.data.success) {
        alert('Listing approved successfully!');
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Error approving listing:', error);
      alert(error.response?.data?.message || 'Failed to approve listing');
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectModal = (listingId) => {
    setRejectModal({ show: true, listingId, reason: '' });
  };

  const closeRejectModal = () => {
    setRejectModal({ show: false, listingId: null, reason: '' });
  };

  const handleReject = async () => {
    if (!rejectModal.reason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      setActionLoading(rejectModal.listingId);
      const response = await api.put(`/api/admin/reject/${rejectModal.listingId}`, {
        reason: rejectModal.reason
      });

      if (response.data.success) {
        alert('Listing rejected');
        closeRejectModal();
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error rejecting listing:', error);
      alert(error.response?.data?.message || 'Failed to reject listing');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar />
      
      <div className="flex-1 ml-20 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">System overview and management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Total Users</h3>
              <div className="w-10 h-10 rounded-lg bg-[#99744A]/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats?.users?.total || 0}</p>
            <p className="text-gray-400 text-sm mt-1">
              {stats?.users?.sellers || 0} sellers · {stats?.users?.buyers || 0} buyers
            </p>
          </div>

          {/* Pending Listings */}
          <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Pending Listings</h3>
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats?.listings?.pending || 0}</p>
            <p className="text-gray-400 text-sm mt-1">Awaiting approval</p>
          </div>

          {/* Active Listings */}
          <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-gray-400 text-sm font-medium">Active Listings</h3>
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats?.listings?.active || 0}</p>
            <p className="text-gray-400 text-sm mt-1">
              {stats?.listings?.sold || 0} sold · {stats?.listings?.rejected || 0} rejected
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5 mb-8">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/admin/users')}
              className="bg-[#99744A] hover:bg-[#7d5f3c] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Manage Users
            </button>
            <button 
              onClick={() => navigate('/admin/reports')}
              className="bg-[#99744A] hover:bg-[#7d5f3c] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              View Reports
            </button>
            <button 
              onClick={() => navigate('/admin/listings')}
              className="bg-[#99744A] hover:bg-[#7d5f3c] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Manage Listings
            </button>
          </div>
        </div>

        {/* Pending Listings Table */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5">
        <h2 className="text-xl font-bold mb-4">Pending Listings</h2>
        
        {pendingListings.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-lg">No pending listings</p>
            <p className="text-sm mt-2">All listings have been reviewed</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Image</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Animal</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Seller</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Price</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Location</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingListings.map((listing) => (
                  <tr key={listing._id} className="border-b border-gray-800 hover:bg-[#222] transition-colors">
                    <td className="py-3 px-4">
                      <img
                        src={listing.images?.[0] || '/placeholder.png'}
                        alt={listing.breed}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{listing.breed}</p>
                      <p className="text-sm text-gray-400">{listing.category}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium">{listing.seller?.name || 'N/A'}</p>
                      <p className="text-sm text-gray-400">{listing.seller?.phone || 'N/A'}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-green-500">Rs. {listing.price?.toLocaleString()}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-gray-300">{listing.location?.city || 'N/A'}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-gray-400 text-sm">
                        {new Date(listing.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(listing._id)}
                          disabled={actionLoading === listing._id}
                          className="bg-[#99744A] hover:bg-[#7d5f3c] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          {actionLoading === listing._id ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => openRejectModal(listing._id)}
                          disabled={actionLoading === listing._id}
                          className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal.show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Reject Listing</h3>
            <p className="text-gray-400 mb-4">Please provide a reason for rejection:</p>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="Enter rejection reason..."
              className="w-full bg-[#0a0a0a] text-white border border-gray-700 rounded-lg p-3 mb-4 h-32 resize-none focus:border-[#99744A] focus:outline-none"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeRejectModal}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading === rejectModal.listingId}
                className="px-4 py-2 bg-[#99744A] hover:bg-[#7d5f3c] text-white rounded-lg transition-colors disabled:opacity-50"
              >
                {actionLoading === rejectModal.listingId ? 'Rejecting...' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
