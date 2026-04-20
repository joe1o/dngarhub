import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import api from '../../services/api';

const Mandis = () => {
  const [mandis, setMandis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMandi, setEditingMandi] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    location: '',
    startDate: '',
    endDate: '',
    allowedCategories: [],
    isActive: true
  });

  const mandiTypes = ['eid', 'horse', 'bird', 'fish', 'adoption', 'general'];
  
  const animalCategories = [
    'cow', 'buffalo', 'goat', 'sheep', 'camel', 'horse', 
    'chicken', 'duck', 'pigeon', 'parrot', 'goldfish', 'cat', 'dog'
  ];

  useEffect(() => {
    fetchMandis();
  }, []);

  const fetchMandis = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/admin/mandis');
      if (response.data.success) {
        setMandis(response.data.mandis);
      }
    } catch (error) {
      console.error('Error fetching mandis:', error);
      alert(error.response?.data?.message || 'Error loading mandis');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingMandi(null);
    setFormData({
      name: '',
      type: '',
      location: '',
      startDate: '',
      endDate: '',
      allowedCategories: [],
      isActive: true
    });
    setShowModal(true);
  };

  const openEditModal = (mandi) => {
    setEditingMandi(mandi);
    setFormData({
      name: mandi.name,
      type: mandi.type,
      location: mandi.location || '',
      startDate: mandi.startDate?.split('T')[0] || '',
      endDate: mandi.endDate?.split('T')[0] || '',
      allowedCategories: mandi.allowedCategories || [],
      isActive: mandi.isActive
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMandi(null);
    setFormData({
      name: '',
      type: '',
      location: '',
      startDate: '',
      endDate: '',
      allowedCategories: [],
      isActive: true
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.type || !formData.location || !formData.startDate || !formData.endDate) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.allowedCategories.length === 0) {
      alert('Please select at least one allowed category');
      return;
    }

    try {
      let response;
      if (editingMandi) {
        response = await api.put(`/api/admin/mandis/${editingMandi._id}`, formData);
      } else {
        response = await api.post('/api/admin/mandis', formData);
      }

      if (response.data.success) {
        alert(editingMandi ? 'Mandi updated successfully!' : 'Mandi created successfully!');
        closeModal();
        fetchMandis();
      }
    } catch (error) {
      console.error('Error saving mandi:', error);
      alert(error.response?.data?.message || 'Error saving mandi');
    }
  };

  const handleDelete = async (mandiId) => {
    if (!confirm('Are you sure you want to delete this mandi?')) return;

    try {
      const response = await api.delete(`/api/admin/mandis/${mandiId}`);
      if (response.data.success) {
        alert('Mandi deleted successfully');
        fetchMandis();
      }
    } catch (error) {
      console.error('Error deleting mandi:', error);
      alert(error.response?.data?.message || 'Error deleting mandi');
    }
  };

  const toggleCategory = (category) => {
    setFormData(prev => ({
      ...prev,
      allowedCategories: prev.allowedCategories.includes(category)
        ? prev.allowedCategories.filter(c => c !== category)
        : [...prev.allowedCategories, category]
    }));
  };

  const getStatusColor = (isActive) => {
    return isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400';
  };

  const getTypeColor = (type) => {
    const colors = {
      eid: 'bg-[#99744A]/20 text-[#99744A]',
      horse: 'bg-blue-500/20 text-blue-400',
      bird: 'bg-purple-500/20 text-purple-400',
      fish: 'bg-cyan-500/20 text-cyan-400',
      adoption: 'bg-pink-500/20 text-pink-400',
      general: 'bg-gray-500/20 text-gray-400'
    };
    return colors[type] || colors.general;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      <AdminSidebar />
      
      <div className="flex-1 ml-20 p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mandi Management</h1>
            <p className="text-gray-400">Create and manage seasonal marketplaces</p>
          </div>
          <button
            onClick={openCreateModal}
            className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Mandi
          </button>
        </div>

        {/* Mandis Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : mandis.length === 0 ? (
          <div className="bg-[#1a1a1a] rounded-lg p-12 border border-white/5 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="text-gray-400 text-lg mb-4">No mandis created yet</p>
            <button
              onClick={openCreateModal}
              className="px-6 py-2 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
            >
              Create Your First Mandi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mandis.map((mandi) => (
              <div key={mandi._id} className="bg-[#1a1a1a] rounded-lg p-6 border border-white/5 hover:border-white/10 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(mandi.type)}`}>
                        {mandi.type}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(mandi.isActive)}`}>
                        {mandi.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{mandi.name}</h3>
                  </div>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>
                      {new Date(mandi.startDate).toLocaleDateString()} - {new Date(mandi.endDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400 mb-2">Allowed Categories:</p>
                    <div className="flex flex-wrap gap-1">
                      {mandi.allowedCategories?.map((category) => (
                        <span key={category} className="px-2 py-1 bg-white/5 text-gray-300 rounded text-xs">
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-white/5">
                  <button
                    onClick={() => openEditModal(mandi)}
                    className="flex-1 px-4 py-2 bg-[#99744A]/20 text-[#99744A] rounded-lg text-sm font-medium hover:bg-[#99744A]/30 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(mandi._id)}
                    className="flex-1 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/30 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Total Mandis</p>
            <p className="text-2xl font-bold text-white">{mandis.length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Active Mandis</p>
            <p className="text-2xl font-bold text-green-400">{mandis.filter(m => m.isActive).length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/5">
            <p className="text-gray-400 text-sm mb-1">Inactive Mandis</p>
            <p className="text-2xl font-bold text-gray-400">{mandis.filter(m => !m.isActive).length}</p>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/10">
            <form onSubmit={handleSubmit} className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {editingMandi ? 'Edit Mandi' : 'Create New Mandi'}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Mandi Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                    placeholder="e.g., Eid-ul-Adha 2025"
                  />
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                  >
                    <option value="">Select type...</option>
                    {mandiTypes.map((type) => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                    placeholder="e.g., Sohrab Goth, Karachi"
                  />
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      End Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-4 py-2 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                    />
                  </div>
                </div>

                {/* Allowed Categories */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Allowed Categories <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {animalCategories.map((category) => (
                      <label
                        key={category}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                          formData.allowedCategories.includes(category)
                            ? 'bg-[#99744A]/20 text-[#99744A] border border-[#99744A]/30'
                            : 'bg-white/5 text-gray-400 border border-white/5 hover:border-white/10'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={formData.allowedCategories.includes(category)}
                          onChange={() => toggleCategory(category)}
                          className="sr-only"
                        />
                        <span className="text-sm">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 rounded border-white/10 bg-[#0a0a0a] text-[#99744A] focus:ring-[#99744A]"
                  />
                  <label htmlFor="isActive" className="text-sm text-gray-400">
                    Set as active (users can see and post in this mandi)
                  </label>
                </div>
              </div>

              <div className="mt-6 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2 bg-white/5 text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                >
                  {editingMandi ? 'Update Mandi' : 'Create Mandi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Mandis;
