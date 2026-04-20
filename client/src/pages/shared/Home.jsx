import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [allItems, setAllItems] = useState([]);
  const [displayLimit, setDisplayLimit] = useState(20); // Start with 20 items (5 rows x 4 cols)
  const [loading, setLoading] = useState(true);
  const [cartItemIds, setCartItemIds] = useState(new Set());
  const [favoriteItemIds, setFavoriteItemIds] = useState(new Set());
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    type: '', // 'animal' or 'product'
    sort: 'newest',
    search: searchParams.get('search') || '',
    location: '',
  });

  // Dynamic categories based on type
  const animalCategories = [
    { value: 'cow', label: 'Cattle' },
    { value: 'goat', label: 'Goats' },
    { value: 'sheep', label: 'Sheep' },
    { value: 'buffalo', label: 'Buffalo' },
    { value: 'camel', label: 'Camels' },
    { value: 'horse', label: 'Horses' },
    { value: 'donkey', label: 'Donkeys' },
    { value: 'dog', label: 'Dogs' },
    { value: 'cat', label: 'Cats' },
    { value: 'bird', label: 'Birds' },
    { value: 'fish', label: 'Fish' },
    { value: 'exotic', label: 'Exotic' },
    { value: 'rare_breed', label: 'Rare Breeds' },
  ];

  const productCategories = [
    { value: 'feed', label: 'Feed' },
    { value: 'livestock_feed', label: 'Livestock Feed' },
    { value: 'medicine', label: 'Medicine' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'accessory', label: 'Accessories' },
    { value: 'other', label: 'Other' },
  ];

  const currentCategories = filters.type === 'animal' 
    ? animalCategories 
    : filters.type === 'product' 
    ? productCategories 
    : [...animalCategories, ...productCategories];

  useEffect(() => {
    // Update search filter from URL
    const searchQuery = searchParams.get('search');
    if (searchQuery !== filters.search) {
      setFilters(prev => ({ ...prev, search: searchQuery || '' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    fetchAllItems();
    loadCartAndFavorites();
    setDisplayLimit(20); // Reset to showing 20 items when filters change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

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

  const fetchAllItems = async () => {
    setLoading(true);
    try {
      // Fetch both animals and products
      const [animalsRes, productsRes] = await Promise.all([
        api.get('/api/animals?limit=50&sort=newest'),
        api.get('/api/products?limit=50')
      ]);

      const animals = animalsRes.data.success ? animalsRes.data.animals.map(a => ({ ...a, itemType: 'animal' })) : [];
      const products = productsRes.data.success ? productsRes.data.products.map(p => ({ ...p, itemType: 'product' })) : [];

      // Combine and shuffle
      let combined = [...animals, ...products];
      
      // Apply filters
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        combined = combined.filter(item => 
          item.name?.toLowerCase().includes(searchLower) ||
          item.description?.toLowerCase().includes(searchLower) ||
          item.category?.toLowerCase().includes(searchLower) ||
          item.breed?.toLowerCase().includes(searchLower)
        );
      }
      if (filters.category) {
        combined = combined.filter(item => item.category === filters.category);
      }
      if (filters.type) {
        combined = combined.filter(item => item.itemType === filters.type);
      }
      if (filters.minPrice) {
        combined = combined.filter(item => item.price >= parseFloat(filters.minPrice));
      }
      if (filters.maxPrice) {
        combined = combined.filter(item => item.price <= parseFloat(filters.maxPrice));
      }
      if (filters.location) {
        const locationLower = filters.location.toLowerCase();
        combined = combined.filter(item => 
          item.location?.city?.toLowerCase().includes(locationLower) ||
          item.location?.state?.toLowerCase().includes(locationLower)
        );
      }

      // Sort
      if (filters.sort === 'price_asc') {
        combined.sort((a, b) => a.price - b.price);
      } else if (filters.sort === 'price_desc') {
        combined.sort((a, b) => b.price - a.price);
      } else if (filters.sort === 'weight_asc') {
        combined.sort((a, b) => {
          const weightA = a.weight || 0;
          const weightB = b.weight || 0;
          return weightA - weightB;
        });
      } else if (filters.sort === 'weight_desc') {
        combined.sort((a, b) => {
          const weightA = a.weight || 0;
          const weightB = b.weight || 0;
          return weightB - weightA;
        });
      } else if (filters.sort === 'age_asc') {
        combined.sort((a, b) => {
          const ageA = a.age || 0;
          const ageB = b.age || 0;
          return ageA - ageB;
        });
      } else if (filters.sort === 'age_desc') {
        combined.sort((a, b) => {
          const ageA = a.age || 0;
          const ageB = b.age || 0;
          return ageB - ageA;
        });
      } else if (filters.sort === 'newest') {
        combined.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (filters.sort === 'oldest') {
        combined.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      } else {
        // Default random shuffle
        combined = combined.sort(() => Math.random() - 0.5);
      }

      setAllItems(combined);
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: '' }));
  };

  const handleAddToCart = async (item, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await api.post('/api/cart', {
        itemId: item._id,
        itemType: item.itemType === 'animal' ? 'Animal' : 'Product',
        quantity: 1
      });
      await loadCartAndFavorites();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const handleFavorite = async (item, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      await api.post('/api/favorites/toggle', {
        itemId: item._id,
        itemType: item.itemType === 'animal' ? 'Animal' : 'Product'
      });
      await loadCartAndFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <BuyerNavbar />

      {/* Hero Section */}
      <div className="relative bg-[#0a0a0a] mt-16 py-20">
        <div className="text-center px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-wider uppercase">
            Premium Livestock
          </h1>
          <p className="text-gray-300 text-sm uppercase tracking-widest">
            Pakistan's Trusted Marketplace
          </p>
        </div>
      </div>

      {/* Separator */}
      <div className="border-t border-white/5"></div>

      {/* Filter/Sort Bar */}
      <div className="sticky top-16 z-40 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/5">
        <div className="max-w-[95%] mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            {/* Left - Filters */}
            <div className="flex items-center gap-3">
              <select
                value={filters.type}
                onChange={(e) => {
                  handleFilterChange('type', e.target.value);
                  handleFilterChange('category', ''); // Reset category when type changes
                }}
                className="px-4 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs uppercase tracking-wider focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
              >
                <option value="">ALL TYPES</option>
                <option value="animal">ANIMALS</option>
                <option value="product">PRODUCTS</option>
              </select>

              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="px-4 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs uppercase tracking-wider focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
              >
                <option value="">ALL CATEGORIES</option>
                {currentCategories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label.toUpperCase()}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  placeholder="MIN PRICE"
                  className="w-28 px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs placeholder-gray-500 focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
                />
                <span className="text-gray-600">—</span>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  placeholder="MAX PRICE"
                  className="w-28 px-3 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs placeholder-gray-500 focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
                />
              </div>

              <input
                type="text"
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                placeholder="LOCATION"
                className="w-32 px-4 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs placeholder-gray-500 focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
              />
            </div>

            {/* Right - Sort */}
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="px-4 py-2.5 bg-[#1c1c1c] border border-white/10 rounded text-white text-xs uppercase tracking-wider focus:border-[#99744A] focus:outline-none hover:border-white/20 transition-colors"
            >
              <option value="newest">NEWEST FIRST</option>
              <option value="oldest">OLDEST FIRST</option>
              <option value="price_asc">PRICE: LOW → HIGH</option>
              <option value="price_desc">PRICE: HIGH → LOW</option>
              <option value="weight_asc">WEIGHT: LOW → HIGH</option>
              <option value="weight_desc">WEIGHT: HIGH → LOW</option>
              <option value="age_asc">AGE: LOW → HIGH</option>
              <option value="age_desc">AGE: HIGH → LOW</option>
            </select>
          </div>

          {/* Active Filters Pills */}
          {(filters.search || filters.category || filters.type || filters.minPrice || filters.maxPrice || filters.location) && (
            <div className="flex items-center gap-2 mt-3">
              {filters.search && (
                <button
                  onClick={() => {
                    clearFilter('search');
                    setSearchParams({});
                  }}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white text-xs flex items-center gap-2 hover:bg-white/10 transition-colors"
                >
                  Search: "{filters.search}"
                  <span className="text-gray-400">×</span>
                </button>
              )}
              {filters.category && (
                <button
                  onClick={() => clearFilter('category')}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white text-xs flex items-center gap-2 hover:bg-white/10 transition-colors"
                >
                  {filters.category}
                  <span className="text-gray-400">×</span>
                </button>
              )}
              {filters.type && (
                <button
                  onClick={() => clearFilter('type')}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white text-xs flex items-center gap-2 hover:bg-white/10 transition-colors"
                >
                  {filters.type}
                  <span className="text-gray-400">×</span>
                </button>
              )}
              {filters.location && (
                <button
                  onClick={() => clearFilter('location')}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white text-xs flex items-center gap-2 hover:bg-white/10 transition-colors"
                >
                  Location: {filters.location}
                  <span className="text-gray-400">×</span>
                </button>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <button
                  onClick={() => {
                    clearFilter('minPrice');
                    clearFilter('maxPrice');
                  }}
                  className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-white text-xs flex items-center gap-2 hover:bg-white/10 transition-colors"
                >
                  {filters.minPrice && `PKR ${filters.minPrice}`}
                  {filters.minPrice && filters.maxPrice && ' - '}
                  {filters.maxPrice && `PKR ${filters.maxPrice}`}
                  <span className="text-gray-400">×</span>
                </button>
              )}
              <button
                onClick={() => setFilters({ category: '', minPrice: '', maxPrice: '', type: '', sort: 'newest' })}
                className="text-xs text-gray-400 hover:text-white uppercase tracking-wider"
              >
                RESET FILTERS
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Items Grid */}
      <div className="max-w-[95%] mx-auto px-6 py-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-400 text-sm uppercase tracking-wider">Loading...</p>
            </div>
          </div>
        ) : allItems.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm uppercase tracking-wider">No items found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {allItems.slice(0, displayLimit).map((item) => (
              <Link
                key={`${item.itemType}-${item._id}`}
                to={item.itemType === 'animal' ? `/animals/${item._id}` : `/products/${item._id}`}
                className="group"
              >
                {/* Image */}
                <div className="relative bg-[#1c1c1c] rounded overflow-hidden aspect-square">
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt={item.breed || item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-600">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  
                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {((item.itemType === 'animal' && item.seller?.isVerifiedSeller) || 
                      (item.itemType === 'product' && item.vendor?.isVerifiedSeller)) && (
                      <span className="px-2 py-1 bg-black/80 text-white text-[10px] uppercase tracking-wider font-semibold">
                        Verified
                      </span>
                    )}
                    {item.status === 'new' && (
                      <span className="px-2 py-1 bg-black/80 text-white text-[10px] uppercase tracking-wider font-semibold">
                        New
                      </span>
                    )}
                  </div>

                  {/* Hover Info Bar - Slides up from bottom */}
                  <div className="absolute bottom-0 left-0 right-0 bg-[#1c1c1c]/95 backdrop-blur-sm translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <div className="p-4 flex items-start justify-between gap-3">
                      {/* Left - Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                          {item.itemType === 'animal' ? item.seller?.name : item.vendor?.name || 'DNGARHUB'}
                        </p>
                        <h3 className="text-sm font-semibold text-white mb-1 truncate">
                          {item.breed || item.name}
                        </h3>
                        <p className="text-xs text-gray-300">
                          {item.itemType === 'animal' ? (
                            <>
                              {item.category} • {item.gender} • {item.age}mo
                            </>
                          ) : (
                            <>
                              {item.category}
                            </>
                          )} • PKR {item.price?.toLocaleString()}
                        </p>
                      </div>

                      {/* Right - Icons */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => handleAddToCart(item, e)}
                          className={`w-8 h-8 border transition-all flex items-center justify-center ${
                            cartItemIds.has(`${item._id}-${item.itemType}`)
                              ? 'bg-[#99744A] border-[#99744A] text-white'
                              : 'border-white/30 hover:bg-[#99744A] hover:border-[#99744A] text-white'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                          </svg>
                        </button>

                        <button
                          onClick={(e) => handleFavorite(item, e)}
                          className={`w-8 h-8 border transition-all flex items-center justify-center ${
                            favoriteItemIds.has(`${item._id}-${item.itemType}`)
                              ? 'bg-[#99744A] border-[#99744A] text-white'
                              : 'border-white/30 hover:bg-[#99744A] hover:border-[#99744A] text-white'
                          }`}
                        >
                          <svg 
                            className="w-3.5 h-3.5" 
                            fill={favoriteItemIds.has(`${item._id}-${item.itemType}`) ? 'currentColor' : 'none'} 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Load More Button */}
          {allItems.length > displayLimit && (
            <div className="text-center mt-12">
              <button 
                onClick={() => setDisplayLimit(prev => prev + 20)}
                className="px-8 py-3 bg-transparent border border-white/20 text-white text-xs uppercase tracking-wider hover:border-[#99744A] hover:text-[#99744A] transition-colors"
              >
                Load More
              </button>
            </div>
          )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-[#1a1f15] border-t border-white/10 py-12 px-6 mt-20">
        <div className="max-w-[95%] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
            <div>
              <h3 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">SHOP</h3>
              <ul className="space-y-2 text-xs">
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors uppercase">Cattle</Link></li>
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors uppercase">Goats</Link></li>
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors uppercase">Sheep</Link></li>
                <li><Link to="/" className="text-gray-400 hover:text-white transition-colors uppercase">Products</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">CUSTOMER CARE</h3>
              <ul className="space-y-2 text-xs">
                <li><a href="mailto:support@dngarhub.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors uppercase">Help & FAQ</a></li>
                <li><a href="mailto:support@dngarhub.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors uppercase">Contact</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">MANDIS</h3>
              <ul className="space-y-2 text-xs">
                <li><Link to="/mandis" className="text-gray-400 hover:text-white transition-colors uppercase">Browse Mandis</Link></li>
                <li><Link to="/mandis" className="text-gray-400 hover:text-white transition-colors uppercase">Seasonal Markets</Link></li>
                <li><Link to="/signup" className="text-gray-400 hover:text-white transition-colors uppercase">Become a Seller</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">NEWSLETTER</h3>
              <p className="text-gray-400 text-xs mb-4">Stay updated with our latest listings</p>
              <form onSubmit={(e) => { e.preventDefault(); e.target.reset(); }} className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 bg-transparent border border-white/10 rounded text-white text-xs placeholder-gray-500 focus:border-[#99744A] focus:outline-none"
                />
                <button type="submit" className="px-4 py-2 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-xs uppercase tracking-wider transition-colors">
                  Sign Up
                </button>
              </form>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-8 text-center text-gray-400 text-xs uppercase tracking-wider">
            © 2025 DNGARHUB. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
