import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const AnimalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(0);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    fetchAnimalDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchAnimalDetails = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/api/animals/${id}`);
      if (response.data.success) {
        setAnimal(response.data.animal);
        
        // Check if already favorited
        try {
          const favRes = await api.get('/api/favorites');
          const isFavorited = favRes.data.favorites?.some(
            fav => fav.itemId === response.data.animal._id && fav.itemType === 'Animal'
          );
          setIsFav(isFavorited);
        } catch (err) {
          console.log('Not checking favorites - user may not be logged in');
        }
      }
    } catch (error) {
      console.error('Error fetching animal:', error);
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
        itemId: animal._id,
        itemType: 'Animal',
        quantity: 1
      });
      alert('Added to cart!');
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
        itemId: animal._id,
        itemType: 'Animal'
      });
      setIsFav(!isFav);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleContactSeller = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    try {
      const response = await api.post('/api/chat/start', {
        recipientId: animal.seller._id,
        animalId: animal._id
      });
      
      if (response.data.success) {
        navigate(`/chat/${response.data.chat._id}`);
      }
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Failed to start chat');
    }
  };

  const handleWhatsApp = () => {
    if (animal?.seller?.phone) {
      const message = `Hi, I'm interested in your ${animal.breed} (${animal.category}) listed on DngarHub for PKR ${animal.price.toLocaleString()}`;
      window.open(`https://wa.me/${animal.seller.phone}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const handleCall = () => {
    if (animal?.seller?.phone) {
      window.location.href = `tel:${animal.seller.phone}`;
    }
  };

  // Combine images and videos
  const allMedia = [
    ...(animal?.images || []).map(url => ({ type: 'image', url })),
    ...(animal?.videos || []).map(url => ({ type: 'video', url }))
  ];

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

  if (!animal) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h3 className="text-xl font-semibold text-white mb-2">Animal not found</h3>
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
          <Link to={`/?category=${animal.category}`} className="hover:text-white transition-colors capitalize">
            {animal.category}
          </Link>
          <span>/</span>
          <span className="text-white">{animal.breed}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Left - Media Gallery */}
          <div>
            {/* Main Media */}
            <div className="bg-[#1c1c1c] rounded overflow-hidden mb-4 aspect-square">
              {allMedia.length > 0 ? (
                allMedia[selectedMedia].type === 'image' ? (
                  <img
                    src={allMedia[selectedMedia].url}
                    alt={animal.breed}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={allMedia[selectedMedia].url}
                    controls
                    className="w-full h-full object-cover"
                  />
                )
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
                    {media.type === 'image' ? (
                      <img src={media.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#1c1c1c] flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z"/>
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right - Info & Actions */}
          <div>
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-white mb-2 uppercase tracking-wide">
                {animal.breed}
              </h1>
              <p className="text-gray-400 text-sm uppercase tracking-wider">
                {animal.category}
              </p>
            </div>

            <div className="text-4xl font-bold text-white mb-8">
              PKR {animal.price?.toLocaleString()}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                className="flex-1 px-6 py-4 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm uppercase tracking-wider font-medium transition-colors"
              >
                Add to Cart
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

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8 pb-8 border-b border-white/10">
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Gender</div>
                <div className="text-white capitalize">{animal.gender}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Age</div>
                <div className="text-white">{animal.age} months</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Weight</div>
                <div className="text-white">{animal.weight} kg</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Location</div>
                <div className="text-white">{animal.location?.city || 'N/A'}</div>
              </div>
            </div>

            {animal.description && (
              <div className="mb-8 pb-8 border-b border-white/10">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">Description</div>
                <p className="text-white text-sm leading-relaxed">{animal.description}</p>
              </div>
            )}

            {animal.medicalCondition && (
              <div className="mb-8 pb-8 border-b border-white/10">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">Medical Condition</div>
                <p className="text-white text-sm leading-relaxed">{animal.medicalCondition}</p>
              </div>
            )}

            {animal.additionalInfo && (
              <div className="mb-8 pb-8 border-b border-white/10">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">Additional Information</div>
                <p className="text-white text-sm leading-relaxed">{animal.additionalInfo}</p>
              </div>
            )}
          </div>
        </div>

        {/* Seller Info - Footer Style */}
        <div className="mt-12 pt-12 border-t border-white/10 text-center">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-6">Seller</div>
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-[#99744A] flex items-center justify-center text-white font-bold text-2xl mb-3">
              {animal.seller?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="text-white font-semibold text-lg mb-1">{animal.seller?.name}</div>
            {animal.seller?.isVerifiedSeller && (
              <div className="text-xs text-green-500">✓ Verified Seller</div>
            )}
            {animal.seller?.description && (
              <p className="text-gray-400 text-sm mt-3 max-w-md">
                {animal.seller.description}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-center max-w-md mx-auto">
            <button
              onClick={handleContactSeller}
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

export default AnimalDetail;
