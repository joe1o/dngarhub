import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const Mandis = () => {
  const navigate = useNavigate();
  const [mandis, setMandis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, eid, horse, bird, fish, adoption, general
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMandis();
  }, []);

  const fetchMandis = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/mandis');
      if (response.data.success) {
        // Only show active mandis
        const activeMandis = response.data.mandis.filter(m => m.isActive);
        setMandis(activeMandis);
      }
    } catch (error) {
      console.error('Error fetching mandis:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredMandis = mandis.filter(mandi => {
    // Filter by type
    if (filter !== 'all' && mandi.type !== filter) {
      return false;
    }

    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        mandi.name?.toLowerCase().includes(search) ||
        mandi.location?.toLowerCase().includes(search) ||
        mandi.description?.toLowerCase().includes(search)
      );
    }

    return true;
  });

  const getMandiTypeColor = (type) => {
    const colors = {
      eid: 'bg-green-500/20 text-green-400 border-green-500/30',
      horse: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      bird: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      fish: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      adoption: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      general: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };
    return colors[type] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysRemaining = (endDate) => {
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleViewMandi = (mandiId) => {
    navigate(`/mandi/${mandiId}/animals`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#99744A] mx-auto mb-4"></div>
          <p className="text-gray-400">Loading mandis...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <BuyerNavbar />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#99744A] to-[#7d5f3d] py-16 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-4">Seasonal Mandis</h1>
          <p className="text-white/80 text-lg">
            Discover seasonal marketplaces for livestock and pets across Pakistan
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-[#1a1a1a] rounded-lg p-6 border border-white/10 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Search Mandis</label>
              <input
                type="text"
                placeholder="Search by name, location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Filter by Type</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="eid">Eid Mandi</option>
                <option value="horse">Horse Mandi</option>
                <option value="bird">Bird Mandi</option>
                <option value="fish">Fish Mandi</option>
                <option value="adoption">Adoption Fair</option>
                <option value="general">General Mandi</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Total Mandis</p>
            <p className="text-2xl font-bold mt-1">{mandis.length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Active Now</p>
            <p className="text-2xl font-bold mt-1 text-green-500">
              {mandis.filter(m => getDaysRemaining(m.endDate) > 0).length}
            </p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Eid Mandis</p>
            <p className="text-2xl font-bold mt-1">{mandis.filter(m => m.type === 'eid').length}</p>
          </div>
          <div className="bg-[#1a1a1a] rounded-lg p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Adoption Fairs</p>
            <p className="text-2xl font-bold mt-1">{mandis.filter(m => m.type === 'adoption').length}</p>
          </div>
        </div>

        {/* Mandis Grid */}
        {filteredMandis.length === 0 ? (
          <div className="bg-[#1a1a1a] rounded-lg p-12 border border-white/10 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="text-xl text-gray-400 mb-2">No mandis found</p>
            <p className="text-gray-500">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMandis.map((mandi) => {
              const daysRemaining = getDaysRemaining(mandi.endDate);
              const isActive = daysRemaining > 0;

              return (
                <div
                  key={mandi._id}
                  className="bg-[#1a1a1a] rounded-lg border border-white/10 overflow-hidden hover:border-[#99744A] transition-all duration-300 hover:transform hover:scale-105 cursor-pointer"
                  onClick={() => handleViewMandi(mandi._id)}
                >
                  {/* Header */}
                  <div className="bg-gradient-to-br from-[#99744A] to-[#7d5f3d] p-6">
                    <div className="flex items-start justify-between mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border uppercase ${getMandiTypeColor(mandi.type)}`}>
                        {mandi.type}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{mandi.name}</h3>
                    <div className="flex items-center text-white/80 text-sm">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {mandi.location}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {mandi.description || 'Browse livestock and products at this seasonal marketplace'}
                    </p>

                    {/* Dates */}
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
                      <div>
                        <p className="text-gray-500 text-xs">Start Date</p>
                        <p className="text-white text-sm font-medium">{formatDate(mandi.startDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-500 text-xs">End Date</p>
                        <p className="text-white text-sm font-medium">{formatDate(mandi.endDate)}</p>
                      </div>
                    </div>

                    {/* Categories */}
                    {mandi.categories && mandi.categories.length > 0 && (
                      <div className="mb-4">
                        <p className="text-gray-500 text-xs mb-2">Available Categories</p>
                        <div className="flex flex-wrap gap-2">
                          {mandi.categories.slice(0, 3).map((category) => (
                            <span
                              key={category}
                              className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-gray-400 capitalize"
                            >
                              {category}
                            </span>
                          ))}
                          {mandi.categories.length > 3 && (
                            <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs text-gray-400">
                              +{mandi.categories.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Status */}
                    <div className="flex items-center justify-between">
                      {isActive ? (
                        <div className="flex items-center text-green-500 text-sm">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                          Active - {daysRemaining} days left
                        </div>
                      ) : (
                        <div className="flex items-center text-gray-500 text-sm">
                          <div className="w-2 h-2 bg-gray-500 rounded-full mr-2"></div>
                          Ended
                        </div>
                      )}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/mandi/${mandi._id}/animals`);
                        }}
                        className="text-[#99744A] hover:text-[#7d5f3d] text-sm font-medium flex items-center"
                      >
                        Browse
                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Mandis;
