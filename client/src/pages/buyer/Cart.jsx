import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const Cart = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCartItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/cart');
      if (response.data.success) {
        setCartItems(response.data.cart.items.map(item => ({
          _id: item.itemId,
          name: item.name,
          price: item.price,
          image: item.image,
          images: [item.image],
          category: item.category,
          type: item.itemType.toLowerCase(),
          quantity: item.quantity
        })));
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, itemType, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      const response = await api.put(`/api/cart/${itemId}`, {
        itemType: itemType === 'animal' ? 'Animal' : 'Product',
        quantity: newQuantity
      });
      
      if (response.data.success) {
        fetchCartItems();
      }
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const removeItem = async (itemId, itemType) => {
    try {
      const response = await api.delete(`/api/cart/${itemId}?itemType=${itemType === 'animal' ? 'Animal' : 'Product'}`);
      
      if (response.data.success) {
        fetchCartItems();
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shipping = subtotal > 0 ? 200 : 0; // Free shipping over certain amount
    return subtotal + shipping;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <BuyerNavbar />

      <div className="max-w-6xl mx-auto px-6 py-8 mt-20">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-wider">Shopping Cart</h1>
          <p className="text-gray-400 text-sm">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</p>
        </div>

        {cartItems.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <h3 className="text-2xl font-semibold text-white mb-3 uppercase tracking-wide">Your cart is empty</h3>
            <p className="text-gray-400 mb-8">Start adding items to your cart</p>
            <Link
              to="/"
              className="inline-block px-8 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm uppercase tracking-wider font-medium transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item._id} className="bg-[#1c1c1c] p-6 rounded flex gap-6">
                  {/* Image */}
                  <Link
                    to={item.type === 'animal' ? `/animals/${item._id}` : `/products/${item._id}`}
                    className="w-32 h-32 bg-[#0a0a0a] rounded overflow-hidden shrink-0"
                  >
                    {item.image || (item.images && item.images[0]) ? (
                      <img
                        src={item.image || item.images[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </Link>

                  {/* Details */}
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <Link
                        to={item.type === 'animal' ? `/animals/${item._id}` : `/products/${item._id}`}
                        className="text-white font-semibold hover:text-[#99744A] transition-colors uppercase tracking-wide"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item._id, item.type)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Remove"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-gray-400 text-sm mb-4 capitalize">{item.category}</p>

                    <div className="flex items-center justify-between">
                      {/* Quantity - Animals cannot change quantity */}
                      {item.type === 'animal' ? (
                        <div className="flex items-center gap-2">
                          <div className="px-4 py-1 text-white bg-white/5 border border-white/10 rounded">Qty: 1</div>
                          <span className="text-xs text-gray-400">(Unique animal)</span>
                        </div>
                      ) : (
                        <div className="flex items-center border border-white/10">
                          <button
                            onClick={() => updateQuantity(item._id, item.type, item.quantity - 1)}
                            className="px-3 py-1 text-white hover:bg-white/5 transition-colors"
                          >
                            −
                          </button>
                          <div className="px-4 py-1 text-white border-x border-white/10">{item.quantity}</div>
                          <button
                            onClick={() => updateQuantity(item._id, item.type, item.quantity + 1)}
                            className="px-3 py-1 text-white hover:bg-white/5 transition-colors"
                          >
                            +
                          </button>
                        </div>
                      )}

                      {/* Price */}
                      <div className="text-right">
                        <div className="text-white font-bold">
                          PKR {(item.price * item.quantity).toLocaleString()}
                        </div>
                        {item.quantity > 1 && (
                          <div className="text-xs text-gray-400">
                            PKR {item.price.toLocaleString()} each
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-[#1c1c1c] p-6 rounded sticky top-24">
                <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Order Summary</h2>

                <div className="space-y-3 mb-6 pb-6 border-b border-white/10">
                  <div className="flex justify-between text-gray-400 text-sm">
                    <span>Subtotal</span>
                    <span className="text-white">PKR {calculateSubtotal().toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-400 text-sm">
                    <span>Shipping</span>
                    <span className="text-white">PKR 200</span>
                  </div>
                </div>

                <div className="flex justify-between text-white font-bold text-lg mb-6">
                  <span>Total</span>
                  <span>PKR {calculateTotal().toLocaleString()}</span>
                </div>

                <button 
                  onClick={() => navigate('/checkout')}
                  className="w-full px-6 py-4 bg-[#99744A] hover:bg-[#7d5f3d] text-white text-sm uppercase tracking-wider font-medium transition-colors mb-3"
                >
                  Proceed to Checkout
                </button>

                <Link
                  to="/"
                  className="block text-center text-gray-400 hover:text-white text-sm uppercase tracking-wider transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
