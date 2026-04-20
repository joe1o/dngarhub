import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const Favorites = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, animals, products

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchFavorites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/favorites');
      if (response.data.success) {
        setFavorites(response.data.favorites.map(item => ({
          _id: item.itemId,
          name: item.name,
          price: item.price,
          image: item.image,
          images: [item.image],
          category: item.category,
          type: item.itemType.toLowerCase()
        })));
      }
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (itemId, itemType) => {
    try {
      const response = await api.delete(`/api/favorites/${itemId}?itemType=${itemType === 'animal' ? 'Animal' : 'Product'}`);
      
      if (response.data.success) {
        fetchFavorites();
      }
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const filteredFavorites = favorites.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'animals') return item.type === 'animal';
    if (filter === 'products') return item.type === 'product';
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading favorites...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <BuyerNavbar />

      <div className="max-w-7xl mx-auto px-6 py-8 mt-20">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-wider">Your Favorites</h1>
          <p className="text-gray-400 text-sm">{favorites.length} {favorites.length === 1 ? 'item' : 'items'} saved</p>
        </div>

        {favorites.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <h3 className="text-2xl font-semibold text-white mb-3 uppercase tracking-wide">No favorites yet</h3>
            <p className="text-gray-400 mb-8">Start adding items to your favorites</p>
            <Link
              to="/"
              className="inline-block px-8 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm uppercase tracking-wider font-medium transition-colors"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <>
            {/* Filter Tabs */}
            <div className="flex gap-4 mb-8 border-b border-white/10">
              <button
                onClick={() => setFilter('all')}
                className={`pb-3 px-2 text-sm uppercase tracking-wider transition-colors ${
                  filter === 'all'
                    ? 'text-white border-b-2 border-[#99744A]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                All ({favorites.length})
              </button>
              <button
                onClick={() => setFilter('animals')}
                className={`pb-3 px-2 text-sm uppercase tracking-wider transition-colors ${
                  filter === 'animals'
                    ? 'text-white border-b-2 border-[#99744A]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Animals ({favorites.filter(f => f.type === 'animal').length})
              </button>
              <button
                onClick={() => setFilter('products')}
                className={`pb-3 px-2 text-sm uppercase tracking-wider transition-colors ${
                  filter === 'products'
                    ? 'text-white border-b-2 border-[#99744A]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Products ({favorites.filter(f => f.type === 'product').length})
              </button>
            </div>

            {/* Favorites Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredFavorites.map((item) => (
                <div key={item._id} className="group relative">
                  {/* Remove Button */}
                  <button
                    onClick={() => removeFavorite(item._id, item.type)}
                    className="absolute top-3 right-3 z-10 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-colors"
                    title="Remove from favorites"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  <Link to={item.type === 'animal' ? `/animals/${item._id}` : `/products/${item._id}`}>
                    <div className="relative bg-[#1c1c1c] rounded overflow-hidden aspect-square mb-3">
                      {(item.image || (item.images && item.images[0])) ? (
                        <>
                          <img
                            src={item.image || item.images[0]}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                          {item.type === 'animal' && (item.hasVideo || (item.videos && item.videos.length > 0)) && (
                            <div className="absolute top-3 left-3 w-8 h-8 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                              </svg>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}

                      {/* Hover Info Bar */}
                      <div className="absolute bottom-0 left-0 right-0 bg-[#1c1c1c]/95 backdrop-blur-sm translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <div className="p-3">
                          <h3 className="text-sm font-semibold text-white mb-1">
                            {item.name}
                          </h3>
                          <p className="text-xs text-gray-300">
                            PKR {item.price?.toLocaleString()}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-400 capitalize">{item.type}</span>
                            {item.category && (
                              <>
                                <span className="text-gray-600">•</span>
                                <span className="text-xs text-gray-400 capitalize">{item.category}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {filteredFavorites.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400">No {filter} in your favorites</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Favorites;
