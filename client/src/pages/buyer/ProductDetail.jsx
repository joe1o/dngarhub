import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(0);
  const [isFav, setIsFav] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/products/${id}`);
      if (response.data.success) {
        setProduct(response.data.product);
        
        // Check if already favorited
        try {
          const favRes = await api.get('/api/favorites');
          const isFavorited = favRes.data.favorites?.some(
            fav => fav.itemId === response.data.product._id && fav.itemType === 'Product'
          );
          setIsFav(isFavorited);
        } catch (err) {
          console.log('Not checking favorites - user may not be logged in');
        }
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      await api.post('/api/cart', {
        itemId: product._id,
        itemType: 'Product',
        quantity: quantity
      });
      alert(`Added ${quantity} item(s) to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      await api.post('/api/favorites/toggle', {
        itemId: product._id,
        itemType: 'Product'
      });
      setIsFav(!isFav);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleContactVendor = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.post('/api/chat/start', {
        recipientId: product.vendor._id,
        productId: product._id,
      });
      
      if (response.data.success) {
        navigate(`/chat/${response.data.chat._id}`);
      }
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Failed to start chat. Please try again.');
    }
  };

  const handleWhatsApp = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (product.vendor?.phone) {
      window.open(`https://wa.me/${product.vendor.phone.replace(/[^0-9]/g, '')}`, '_blank');
    } else {
      alert('Vendor phone number not available');
    }
  };

  const handleCall = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (product.vendor?.phone) {
      window.location.href = `tel:${product.vendor.phone}`;
    } else {
      alert('Vendor phone number not available');
    }
  };

  // Combine images
  const allMedia = [...(product?.images || []).map(url => ({ type: 'image', url }))];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">Product not found</h3>
          <Link to="/" className="text-[#99744A] hover:text-[#7d5f3d]">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <BuyerNavbar />

      <div className="max-w-6xl mx-auto px-6 py-8 mt-20">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-8 uppercase tracking-wider">
          <Link to="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link to={`/?category=${product.category}&type=product`} className="hover:text-white transition-colors capitalize">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-white">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Left - Media Gallery */}
          <div>
            {/* Main Media */}
            <div className="bg-[#1c1c1c] rounded overflow-hidden mb-4 aspect-square">
              {allMedia.length > 0 ? (
                <img
                  src={allMedia[selectedMedia].url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600">
                  <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {allMedia.length > 1 && (
              <div className="grid grid-cols-6 gap-2">
                {allMedia.map((media, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedMedia(idx)}
                    className={`relative h-16 rounded overflow-hidden border transition-all ${
                      selectedMedia === idx
                        ? 'border-[#99744A] border-2'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={media.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right - Info & Actions */}
          <div>
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-white mb-2 uppercase tracking-wide">
                {product.name}
              </h1>
              <p className="text-gray-400 text-sm uppercase tracking-wider">
                {product.category}
              </p>
            </div>

            <div className="text-4xl font-bold text-white mb-2">
              PKR {product.price?.toLocaleString()}
            </div>
            <div className="text-sm text-gray-400 mb-8">
              {product.stock > 0 ? (
                <span className="text-green-500">In Stock ({product.stock} available)</span>
              ) : (
                <span className="text-red-500">Out of Stock</span>
              )}
            </div>

            {/* Quantity Selector */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4 mb-8">
                <div className="text-xs text-gray-400 uppercase tracking-wider">Quantity</div>
                <div className="flex items-center border border-white/10">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-white hover:bg-white/5 transition-colors"
                  >
                    −
                  </button>
                  <div className="px-6 py-2 text-white border-x border-white/10">{quantity}</div>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-2 text-white hover:bg-white/5 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 px-6 py-4 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm uppercase tracking-wider font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={handleFavorite}
                className={`px-6 py-4 border transition-colors ${
                  isFav 
                    ? 'bg-[#99744A] border-[#99744A] text-white' 
                    : 'border-white/20 text-white hover:border-[#99744A] hover:text-[#99744A]'
                }`}
              >
                <svg className="w-5 h-5" fill={isFav ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {product.description && (
              <div className="mb-8 pb-8 border-b border-white/10">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">Description</div>
                <p className="text-white text-sm leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Vendor Info - Footer Style */}
        <div className="mt-12 pt-12 border-t border-white/10 text-center">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-6">Vendor</div>
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-[#99744A] flex items-center justify-center text-white font-bold text-2xl mb-3">
              {product.vendor?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-white font-semibold text-lg mb-1">{product.vendor?.name}</div>
            {product.vendor?.isVerifiedSeller && (
              <div className="text-xs text-green-500">✓ Verified Vendor</div>
            )}
            {product.vendor?.description && (
              <p className="text-gray-400 text-sm mt-3 max-w-md">
                {product.vendor.description}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-center max-w-md mx-auto">
            <button
              onClick={handleContactVendor}
              className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#99744A] text-white text-xs uppercase tracking-wider transition-colors"
            >
              Chat
            </button>
            <button
              onClick={handleWhatsApp}
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white text-xs uppercase tracking-wider transition-colors"
            >
              WhatsApp
            </button>
            <button
              onClick={handleCall}
              className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#99744A] text-white text-xs uppercase tracking-wider transition-colors"
            >
              Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
