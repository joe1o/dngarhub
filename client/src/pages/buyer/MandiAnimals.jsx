import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const MandiAnimals = () => {
  const { mandiId } = useParams();
  const [mandi, setMandi] = useState(null);
  const [animals, setAnimals] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('animals');
  const [loading, setLoading] = useState(true);
  const [cartItemIds, setCartItemIds] = useState(new Set());
  const [favoriteItemIds, setFavoriteItemIds] = useState(new Set());

  useEffect(() => {
    fetchMandiAndAnimals();
    loadCartAndFavorites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mandiId]);

  const fetchMandiAndAnimals = async () => {
    setLoading(true);
    try {
      // Fetch mandi details and items
      const [mandiRes, itemsRes] = await Promise.all([
        api.get(`/api/mandis/${mandiId}`),
        api.get(`/api/mandis/${mandiId}/items`)
      ]);
      
      setMandi(mandiRes.data.mandi);
      setAnimals(itemsRes.data.animals || []);
      setProducts(itemsRes.data.products || []);
    } catch (error) {
      console.error('Error fetching mandi items:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCartAndFavorites = async () => {
    try {
      const [cartRes, favRes] = await Promise.all([
        api.get('/api/cart').catch(() => ({ data: { cart: { items: [] } } })),
        api.get('/api/favorites').catch(() => ({ data: { favorites: [] } }))
      ]);
      
      const cartIds = new Set(
        cartRes.data.cart?.items?.map(item => `${item.itemId}-${item.itemType.toLowerCase()}`) || []
      );
      const favIds = new Set(
        favRes.data.favorites?.map(item => `${item.itemId}-${item.itemType.toLowerCase()}`) || []
      );
      
      setCartItemIds(cartIds);
      setFavoriteItemIds(favIds);
    } catch (error) {
      console.error('Error loading cart/favorites:', error);
    }
  };

  const handleAddToCart = async (item, itemType, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await api.post('/api/cart', {
        itemId: item._id,
        itemType: itemType,
        quantity: 1
      });
      await loadCartAndFavorites();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const handleFavorite = async (item, itemType, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await api.post('/api/favorites/toggle', {
        itemId: item._id,
        itemType: itemType
      });
      await loadCartAndFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <BuyerNavbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#99744A]"></div>
        </div>
      </div>
    );
  }

  if (!mandi) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <BuyerNavbar />
        <div className="flex items-center justify-center h-screen">
          <p className="text-gray-400">Mandi not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <BuyerNavbar />

      {/* Mandi Header */}
      <div className="bg-gradient-to-r from-[#99744A] to-[#7d5f3d] py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-white/60 text-sm mb-4">
            <Link to="/mandis" className="hover:text-white">Mandis</Link>
            <span>/</span>
            <span className="text-white">{mandi.name}</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">{mandi.name}</h1>
          {mandi.location && (
            <div className="flex items-center text-white/80 text-lg">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {mandi.location}
            </div>
          )}
          <p className="text-white/70 mt-3">
            {mandi.description || 'Browse livestock at this seasonal marketplace'}
          </p>
        </div>
      </div>

      {/* Tabs and Items Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-white/10">
          <button
            onClick={() => setActiveTab('animals')}
            className={`pb-4 px-2 text-lg font-medium transition-colors relative ${
              activeTab === 'animals'
                ? 'text-[#99744A]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Animals ({animals.length})
            {activeTab === 'animals' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#99744A]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`pb-4 px-2 text-lg font-medium transition-colors relative ${
              activeTab === 'products'
                ? 'text-[#99744A]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Products ({products.length})
            {activeTab === 'products' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#99744A]" />
            )}
          </button>
        </div>

        {/* Animals Tab */}
        {activeTab === 'animals' && (
          animals.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg mb-4">No animals listed in this mandi yet</p>
              <Link
                to="/mandis"
                className="text-[#99744A] hover:text-[#7d5f3d] font-medium"
              >
                Browse other mandis
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {animals.map((animal) => {
                const isInCart = cartItemIds.has(`${animal._id}-animal`);
                const isFavorite = favoriteItemIds.has(`${animal._id}-animal`);

                return (
                  <Link
                    key={animal._id}
                    to={`/animals/${animal._id}`}
                    className="group relative bg-[#1a1a1a] border border-white/5 rounded-lg overflow-hidden hover:border-[#99744A] transition-all duration-300"
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-[#0a0a0a] overflow-hidden">
                      {animal.images && animal.images.length > 0 ? (
                        <img
                          src={animal.images[0]}
                          alt={animal.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-20 h-20 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => handleFavorite(animal, 'Animal', e)}
                        className="absolute top-3 right-3 w-9 h-9 bg-black/60 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-black/80 transition-colors z-10"
                      >
                        <svg
                          className={`w-5 h-5 ${isFavorite ? 'fill-[#99744A] text-[#99744A]' : 'text-white'}`}
                          fill={isFavorite ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white uppercase tracking-wider">
                        {animal.category}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold mb-1 text-white group-hover:text-[#99744A] transition-colors">
                        {animal.name}
                      </h3>
                      <p className="text-sm text-gray-400 mb-3 capitalize">{animal.breed}</p>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                        {animal.age && (
                          <div className="text-gray-500">
                            <span className="block text-gray-400">Age</span>
                            <span className="text-white">{animal.age} {animal.ageUnit || 'months'}</span>
                          </div>
                        )}
                        {animal.weight && (
                          <div className="text-gray-500">
                            <span className="block text-gray-400">Weight</span>
                            <span className="text-white">{animal.weight} kg</span>
                          </div>
                        )}
                      </div>

                      {/* Price & Cart */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/5">
                        <div>
                          <p className="text-xs text-gray-500">Price</p>
                          <p className="text-xl font-bold text-[#99744A]">
                            Rs. {animal.price?.toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={(e) => handleAddToCart(animal, 'Animal', e)}
                          disabled={isInCart}
                          className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                            isInCart
                              ? 'bg-[#99744A]/50 text-white cursor-not-allowed'
                              : 'bg-[#99744A] text-white hover:bg-[#7d5f3d]'
                          }`}
                        >
                          {isInCart ? 'In Cart' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg mb-4">No products listed in this mandi yet</p>
              <Link
                to="/mandis"
                className="text-[#99744A] hover:text-[#7d5f3d] font-medium"
              >
                Browse other mandis
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => {
                const isInCart = cartItemIds.has(`${product._id}-product`);
                const isFavorite = favoriteItemIds.has(`${product._id}-product`);

                return (
                  <Link
                    key={product._id}
                    to={`/products/${product._id}`}
                    className="group relative bg-[#1a1a1a] border border-white/5 rounded-lg overflow-hidden hover:border-[#99744A] transition-all duration-300"
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-[#0a0a0a] overflow-hidden">
                      {product.images && product.images.length > 0 ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                          <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>
                      )}

                      {/* Favorite Button */}
                      <button
                        onClick={(e) => handleFavorite(product, 'Product', e)}
                        className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-colors z-10"
                      >
                        <svg
                          className={`w-5 h-5 ${isFavorite ? 'fill-[#99744A] text-[#99744A]' : 'text-white'}`}
                          fill={isFavorite ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </button>

                      {/* Category Badge */}
                      <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white uppercase tracking-wider">
                        {product.category}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold mb-1 text-white group-hover:text-[#99744A] transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-400 mb-3 line-clamp-2">{product.description || 'No description'}</p>

                      {/* Stock */}
                      <div className="mb-3 text-xs">
                        <span className="text-gray-400">Stock: </span>
                        <span className={product.stock > 0 ? 'text-green-400' : 'text-red-400'}>
                          {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                        </span>
                      </div>

                      {/* Price & Cart */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/5">
                        <div>
                          <p className="text-xs text-gray-500">Price</p>
                          <p className="text-xl font-bold text-[#99744A]">
                            Rs. {product.price?.toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={(e) => handleAddToCart(product, 'Product', e)}
                          disabled={isInCart || product.stock === 0}
                          className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                            isInCart || product.stock === 0
                              ? 'bg-[#99744A]/50 text-white cursor-not-allowed'
                              : 'bg-[#99744A] text-white hover:bg-[#7d5f3d]'
                          }`}
                        >
                          {isInCart ? 'In Cart' : product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default MandiAnimals;
