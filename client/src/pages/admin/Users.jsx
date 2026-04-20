import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, buyer, seller, vendor, banned
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/admin/users');
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      alert(error.response?.data?.message || 'Error loading users');
    } finally {
      setLoading(false);
    }
  };

  const handleBanToggle = async (userId, currentStatus) => {
    const action = currentStatus === 'banned' ? 'unban' : 'ban';
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      setActionLoading(userId);
      const response = await api.put(`/api/admin/users/${userId}/ban`, {
        action: action
      });

      if (response.data.success) {
        alert(`User ${action}ned successfully`);
        fetchUsers();
      }
    } catch (error) {
      console.error(`Error ${action}ning user:`, error);
      alert(error.response?.data?.message || `Failed to ${action} user`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerifyToggle = async (userId, currentStatus) => {
    const action = currentStatus ? 'unverify' : 'verify';
    if (!confirm(`Are you sure you want to ${action} this seller?`)) return;

    try {
      setActionLoading(userId);
      const response = await api.put(`/api/admin/users/${userId}/verify`, {
        verified: !currentStatus
      });

      if (response.data.success) {
        alert(`Seller ${action}ied successfully`);
        fetchUsers();
      }
    } catch (error) {
      console.error(`Error ${action}ing seller:`, error);
      alert(error.response?.data?.message || `Failed to ${action} seller`);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(user => {
    // Don't show admin users
    if (user.role === 'admin') return false;

    // Filter by role/status
    if (filter === 'all') {
      // Show all
    } else if (filter === 'banned') {
      if (user.status !== 'banned') return false;
    } else {
      if (user.role !== filter) return false;
    }

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        user.name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.phone?.toLowerCase().includes(search)
      );
    }

    return true;
  });

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-red-500/20 text-red-400';
      case 'seller': return 'bg-[#99744A]/20 text-[#99744A]';
      case 'vendor': return 'bg-purple-500/20 text-purple-400';
      default: return 'bg-blue-500/20 text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar />
      
      <div className="flex-1 ml-20 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">User Management</h1>
          <p className="text-gray-400">Manage all users, ban/verify sellers</p>
        </div>

        {/* Filters & Search */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              {['all', 'buyer', 'seller', 'vendor', 'banned'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === status
                      ? 'bg-[#99744A] text-white'
                      : 'bg-[#0a0a0a] text-gray-400 hover:text-white border border-white/10'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                  {status !== 'all' && (
                    <span className="ml-2 text-xs opacity-70">
                      ({users.filter(u => status === 'banned' ? u.status === 'banned' : u.role === status).length})
                    </span>
                  )}
                  {status === 'all' && (
                    <span className="ml-2 text-xs opacity-70">({users.length})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-[#1a1a1a] rounded-lg p-12 border border-white/5 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <p className="text-gray-400 text-lg">No users found</p>
          </div>
        ) : (
          <div className="bg-[#1a1a1a] rounded-lg border border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#0a0a0a] border-b border-white/5">
                  <tr>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">User</th>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Contact</th>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Role</th>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Status</th>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Joined</th>
                    <th className="text-left p-4 text-gray-400 font-medium text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#99744A]/20 flex items-center justify-center text-[#99744A] font-bold">
                            {user.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-white flex items-center gap-2">
                              {user.name}
                              {user.isVerifiedSeller && (
                                <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                              )}
                            </p>
                            <p className="text-sm text-gray-400">{user.city || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="text-white text-sm">{user.email}</p>
                        <p className="text-gray-400 text-xs">{user.phone || 'N/A'}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.status === 'banned' 
                            ? 'bg-red-500/20 text-red-400' 
                            : 'bg-green-500/20 text-green-400'
                        }`}>
                          {user.status === 'banned' ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400 text-sm">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {/* Ban/Unban Button */}
                          <button
                            onClick={() => handleBanToggle(user._id, user.status)}
                            disabled={actionLoading === user._id || user.role === 'admin'}
                            className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                              user.status === 'banned'
                                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                            }`}
                          >
                            {actionLoading === user._id ? '...' : user.status === 'banned' ? 'Unban' : 'Ban'}
                          </button>

                          {/* Verify Button (only for sellers) */}
                          {(user.role === 'seller' || user.role === 'vendor') && (
                            <button
                              onClick={() => handleVerifyToggle(user._id, user.isVerifiedSeller)}
                              disabled={actionLoading === user._id}
                              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                                user.isVerifiedSeller
                                  ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                                  : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
                              }`}
                            >
                              {actionLoading === user._id ? '...' : user.isVerifiedSeller ? 'Unverify' : 'Verify'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Total Users</p>
            <p className="text-2xl font-bold text-white">{users.length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Sellers</p>
            <p className="text-2xl font-bold text-white">{users.filter(u => u.role === 'seller').length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Verified</p>
            <p className="text-2xl font-bold text-white">{users.filter(u => u.isVerifiedSeller).length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Banned</p>
            <p className="text-2xl font-bold text-white">{users.filter(u => u.status === 'banned').length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Users;
