import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const MyListings = () => {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, active, sold, rejected
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [detailModal, setDetailModal] = useState({ show: false, listing: null });
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/animals/seller/my-listings');
      if (response.data.success) {
        setListings(response.data.animals);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      alert(error.response?.data?.message || 'Error loading listings');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsSold = async (id) => {
    try {
      const response = await api.put(`/api/animals/${id}/sold`);
      if (response.data.success) {
        alert('Listing marked as sold!');
        fetchListings();
      }
    } catch (error) {
      console.error('Error marking as sold:', error);
      alert(error.response?.data?.message || 'Error updating listing');
    }
  };

  const handleDelete = async () => {
    try {
      const response = await api.delete(`/api/animals/${deleteModal.id}`);
      if (response.data.success) {
        alert('Listing deleted successfully');
        setDeleteModal({ show: false, id: null });
        fetchListings();
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
      alert(error.response?.data?.message || 'Error deleting listing');
    }
  };

  const filteredListings = listings.filter((listing) => {
    if (filter === 'all') return true;
    return listing.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30';
      case 'active':
        return 'bg-green-500/10 text-green-500 border-green-500/30';
      case 'sold':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
      case 'rejected':
        return 'bg-red-500/10 text-red-500 border-red-500/30';
      default:
        return 'bg-gray-500/10 text-gray-500 border-gray-500/30';
    }
  };

  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">My Listings</h1>
              <p className="text-gray-400">Manage your animal listings</p>
            </div>
            <button
              onClick={() => navigate('/add-listing')}
              className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
            >
              Add New Listing
            </button>
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {['all', 'pending', 'active', 'sold', 'rejected'].map((status) => (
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
                    ({listings.filter((l) => l.status === status).length})
                  </span>
                )}
                {status === 'all' && (
                  <span className="ml-2 text-sm opacity-70">({listings.length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Listings Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Loading listings...</p>
              </div>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-semibold text-white mb-2">No listings found</h3>
              <p className="text-gray-400 mb-6">
                {filter === 'all'
                  ? "You haven't created any listings yet"
                  : `No ${filter} listings`}
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => navigate('/add-listing')}
                  className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                >
                  Create Your First Listing
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <div
                  key={listing._id}
                  onClick={() => {
                    setDetailModal({ show: true, listing });
                    setSelectedImage(0);
                  }}
                  className="bg-[#1c1c1c] rounded-lg border border-white/5 overflow-hidden hover:border-[#99744A]/50 transition-all group cursor-pointer"
                >
                  {/* Image */}
                  <div className="relative h-48 bg-[#0a0a0a] overflow-hidden">
                    {listing.images && listing.images.length > 0 ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.breed}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <svg
                          className="w-16 h-16"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}
                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                          listing.status
                        )}`}
                      >
                        {getStatusText(listing.status)}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="mb-3">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {listing.breed || 'Unknown Breed'}
                      </h3>
                      <p className="text-sm text-gray-400 capitalize">
                        {listing.category} • {listing.gender} • {listing.age} months
                      </p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-2xl font-bold text-[#99744A]">
                          PKR {listing.price?.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">{listing.city || 'Location'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-400">
                          {listing.weight ? `${listing.weight} kg` : 'Weight N/A'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {listing.views || 0} views
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      {listing.status === 'active' && (
                        <button
                          onClick={() => handleMarkAsSold(listing._id)}
                          className="flex-1 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded-lg text-sm font-medium transition-colors border border-blue-500/30"
                        >
                          Mark as Sold
                        </button>
                      )}
                      {(listing.status === 'pending' || listing.status === 'active') && (
                        <button
                          onClick={() => navigate(`/edit-listing/${listing._id}`)}
                          className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteModal({ show: true, id: listing._id })}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg text-sm font-medium transition-colors border border-red-500/30"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#1c1c1c] rounded-lg border border-white/10 p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-white mb-2">Delete Listing</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this listing? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, id: null })}
                className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailModal.show && detailModal.listing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-[#1c1c1c] rounded-lg border border-white/10 max-w-5xl w-full my-8">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white">Listing Details</h2>
              <button
                onClick={() => setDetailModal({ show: false, listing: null })}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left - Media */}
                <div>
                  {/* Main Image */}
                  <div className="bg-black rounded-lg overflow-hidden mb-4">
                    {detailModal.listing.images && detailModal.listing.images.length > 0 ? (
                      <img
                        src={detailModal.listing.images[selectedImage]}
                        alt={detailModal.listing.breed}
                        className="w-full h-80 object-contain"
                      />
                    ) : (
                      <div className="w-full h-80 flex items-center justify-center text-gray-600">
                        <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Thumbnails */}
                  {detailModal.listing.images && detailModal.listing.images.length > 1 && (
                    <div className="grid grid-cols-5 gap-2 mb-4">
                      {detailModal.listing.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`h-16 rounded-lg overflow-hidden border-2 transition-all ${
                            selectedImage === index ? 'border-[#99744A]' : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img src={image} alt={`Thumb ${index + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Video */}
                  {detailModal.listing.videos && detailModal.listing.videos.length > 0 && (
                    <div className="bg-black rounded-lg overflow-hidden">
                      <video controls className="w-full" src={detailModal.listing.videos[0]}>
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}
                </div>

                {/* Right - Details */}
                <div className="space-y-4">
                  {/* Status */}
                  <div>
                    <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(detailModal.listing.status)}`}>
                      {getStatusText(detailModal.listing.status)}
                    </span>
                  </div>

                  {/* Title */}
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {detailModal.listing.breed || 'Unknown Breed'}
                    </h3>
                    <p className="text-gray-400 capitalize">
                      {detailModal.listing.category} • {detailModal.listing.gender} • {detailModal.listing.age} months
                    </p>
                  </div>

                  {/* Price */}
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <div className="text-sm text-gray-400 mb-1">Price</div>
                    <div className="text-3xl font-bold text-[#99744A]">
                      PKR {detailModal.listing.price?.toLocaleString()}
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <h4 className="text-white font-semibold mb-3">Details</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-gray-400">Weight</div>
                        <div className="text-white font-medium">{detailModal.listing.weight ? `${detailModal.listing.weight} kg` : 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Age</div>
                        <div className="text-white font-medium">{detailModal.listing.age} months</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Gender</div>
                        <div className="text-white font-medium capitalize">{detailModal.listing.gender}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Location</div>
                        <div className="text-white font-medium capitalize">{detailModal.listing.city || detailModal.listing.location?.city || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Views</div>
                        <div className="text-white font-medium">{detailModal.listing.views || 0}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Category</div>
                        <div className="text-white font-medium capitalize">{detailModal.listing.category}</div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {detailModal.listing.description && (
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <h4 className="text-white font-semibold mb-2">Description</h4>
                      <p className="text-gray-400 text-sm whitespace-pre-wrap">{detailModal.listing.description}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    {detailModal.listing.status === 'active' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkAsSold(detailModal.listing._id);
                          setDetailModal({ show: false, listing: null });
                        }}
                        className="flex-1 px-4 py-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded-lg font-medium transition-colors border border-blue-500/30"
                      >
                        Mark as Sold
                      </button>
                    )}
                    {(detailModal.listing.status === 'pending' || detailModal.listing.status === 'active') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/edit-listing/${detailModal.listing._id}`);
                        }}
                        className="flex-1 px-4 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailModal({ show: false, listing: null });
                        setDeleteModal({ show: true, id: detailModal.listing._id });
                      }}
                      className="px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg font-medium transition-colors border border-red-500/30"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyListings;
