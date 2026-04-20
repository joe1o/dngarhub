import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';

const ManageListings = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('animals'); // animals or products
  const [filter, setFilter] = useState('all'); // all, pending, active, sold, rejected
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectModal, setRejectModal] = useState({ show: false, itemId: null, reason: '', type: '' });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'animals') {
        const response = await api.get('/api/admin/animals');
        if (response.data.success) {
          setListings(response.data.animals);
        }
      } else {
        const response = await api.get('/api/admin/products');
        if (response.data.success) {
          setProducts(response.data.products);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Error loading listings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id, type) => {
    if (!confirm('Are you sure you want to approve this listing?')) return;

    try {
      setActionLoading(id);
      const endpoint = type === 'animal' 
        ? `/api/admin/animals/${id}/approve`
        : `/api/admin/products/${id}/approve`;
      
      const response = await api.put(endpoint);

      if (response.data.success) {
        alert('Listing approved successfully');
        fetchData();
      }
    } catch (error) {
      console.error('Error approving listing:', error);
      alert(error.response?.data?.message || 'Failed to approve listing');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async () => {
    const { itemId, reason, type } = rejectModal;
    if (!reason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    try {
      setActionLoading(itemId);
      const endpoint = type === 'animal'
        ? `/api/admin/animals/${itemId}/reject`
        : `/api/admin/products/${itemId}/reject`;

      const response = await api.put(endpoint, { reason });

      if (response.data.success) {
        alert('Listing rejected successfully');
        setRejectModal({ show: false, itemId: null, reason: '', type: '' });
        fetchData();
      }
    } catch (error) {
      console.error('Error rejecting listing:', error);
      alert(error.response?.data?.message || 'Failed to reject listing');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id, type) => {
    if (!confirm('Are you sure you want to delete this listing? This action cannot be undone.')) return;

    try {
      setActionLoading(id);
      const endpoint = type === 'animal'
        ? `/api/admin/animals/${id}`
        : `/api/admin/products/${id}`;

      const response = await api.delete(endpoint);

      if (response.data.success) {
        alert('Listing deleted successfully');
        fetchData();
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert(error.response?.data?.message || 'Failed to delete listing');
    } finally {
      setActionLoading(null);
    }
  };

  const openRejectModal = (id, type) => {
    setRejectModal({ show: true, itemId: id, reason: '', type });
  };

  const currentData = activeTab === 'animals' ? listings : products;

  const filteredData = currentData.filter(item => {
    // Filter by status
    if (filter !== 'all' && item.status !== filter) {
      return false;
    }

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const name = activeTab === 'animals' ? item.breed : item.name;
      const seller = activeTab === 'animals' ? item.seller?.name : item.vendor?.name;
      
      return (
        name?.toLowerCase().includes(search) ||
        seller?.toLowerCase().includes(search) ||
        item.category?.toLowerCase().includes(search)
      );
    }

    return true;
  });

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-500/20 text-yellow-400',
      active: 'bg-green-500/20 text-green-400',
      sold: 'bg-blue-500/20 text-blue-400',
      rejected: 'bg-red-500/20 text-red-400',
    };
    return badges[status] || 'bg-gray-500/20 text-gray-400';
  };

  const stats = {
    total: currentData.length,
    pending: currentData.filter(i => i.status === 'pending').length,
    active: currentData.filter(i => i.status === 'active').length,
    sold: currentData.filter(i => i.status === 'sold').length,
    rejected: currentData.filter(i => i.status === 'rejected').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#99744A] mx-auto mb-4"></div>
          <p className="text-gray-400">Loading listings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar />
      
      <div className="flex-1 ml-20 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Manage Listings</h1>
          <p className="text-gray-400">Review and manage all animal and product listings</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('animals')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'animals'
                ? 'bg-[#99744A] text-white'
                : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            Animal Listings
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'products'
                ? 'bg-[#99744A] text-white'
                : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            Product Listings
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {['total', 'pending', 'active', 'sold', 'rejected'].map(stat => (
            <div key={stat} className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
              <p className="text-gray-400 text-sm capitalize">{stat}</p>
              <p className="text-2xl font-bold mt-1">{stats[stat]}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search by name, seller, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Filter by Status</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="sold">Sold</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listings Table */}
        <div className="bg-[#1a1a1a] rounded-lg border border-white/5 overflow-hidden">
          {filteredData.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-lg">No listings found</p>
              <p className="text-sm mt-2">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#0a0a0a]">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">Image</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">
                      {activeTab === 'animals' ? 'Breed' : 'Product'}
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">
                      {activeTab === 'animals' ? 'Seller' : 'Vendor'}
                    </th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">Price</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">Date</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((item) => (
                    <tr key={item._id} className="border-t border-white/5 hover:bg-[#222] transition-colors">
                      <td className="py-4 px-6">
                        <img
                          src={item.images?.[0] || '/placeholder.png'}
                          alt={activeTab === 'animals' ? item.breed : item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold">{activeTab === 'animals' ? item.breed : item.name}</p>
                        <p className="text-sm text-gray-400">{item.category}</p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-medium">
                          {activeTab === 'animals' ? item.seller?.name : item.vendor?.name || 'N/A'}
                        </p>
                        <p className="text-sm text-gray-400">
                          {activeTab === 'animals' ? item.seller?.phone : item.vendor?.phone || 'N/A'}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-green-500">
                          Rs. {item.price?.toLocaleString()}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-gray-400 text-sm">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          {item.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(item._id, activeTab === 'animals' ? 'animal' : 'product')}
                                disabled={actionLoading === item._id}
                                className="bg-[#99744A] hover:bg-[#7d5f3d] text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => openRejectModal(item._id, activeTab === 'animals' ? 'animal' : 'product')}
                                disabled={actionLoading === item._id}
                                className="bg-[#4a4a4a] hover:bg-[#5a5a5a] text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => handleDelete(item._id, activeTab === 'animals' ? 'animal' : 'product')}
                            disabled={actionLoading === item._id}
                            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                          >
                            Delete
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
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] rounded-lg p-8 max-w-md w-full border border-white/10">
            <h2 className="text-2xl font-bold mb-4">Reject Listing</h2>
            <p className="text-gray-400 mb-4">Please provide a reason for rejection:</p>
            <textarea
              value={rejectModal.reason}
              onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
              placeholder="Enter rejection reason..."
              rows={4}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none resize-none mb-6"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRejectModal({ show: false, itemId: null, reason: '', type: '' })}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectModal.reason.trim() || actionLoading}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageListings;
