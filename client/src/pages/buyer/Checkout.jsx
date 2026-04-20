import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BuyerNavbar from '../../components/BuyerNavbar';
import api from '../../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [shippingInfo, setShippingInfo] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchCartItems();
    // Pre-fill user information
    if (user) {
      setShippingInfo({
        fullName: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.location?.city || '',
        postalCode: '',
      });
    }
  }, [isAuthenticated, user, navigate]);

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
          quantity: item.quantity,
          itemType: item.itemType,
        })));
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handleInputChange = (e) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!shippingInfo.fullName || !shippingInfo.phone || !shippingInfo.address || !shippingInfo.city) {
      alert('Please fill in all required fields');
      return;
    }

    setProcessing(true);

    try {
      // Format items for order
      const items = cartItems
        .filter(item => item.itemType === 'Product')
        .map(item => ({
          productId: item._id,
          quantity: item.quantity,
        }));

      if (items.length === 0) {
        alert('Only products can be ordered. Animals require direct contact with seller.');
        setProcessing(false);
        return;
      }

      // Create order
      const response = await api.post('/api/orders', {
        items,
        shippingAddress: shippingInfo,
        paymentMethod,
      });

      if (response.data.success) {
        // Clear cart items that were ordered
        for (const item of cartItems) {
          if (item.itemType === 'Product') {
            await api.delete(`/api/cart/${item._id}?itemType=Product`);
          }
        }

        alert('Order placed successfully!');
        navigate('/orders');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(error.response?.data?.message || 'Failed to place order');
    } finally {
      setProcessing(false);
    }
  };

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

  const productItems = cartItems.filter(item => item.itemType === 'Product');

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <BuyerNavbar />

      <div className="max-w-6xl mx-auto px-6 py-8 mt-20">
        <h1 className="text-3xl font-bold text-white mb-8 uppercase tracking-wider">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Shipping & Payment Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Shipping Information */}
              <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                <h2 className="text-xl font-semibold text-white mb-4">Shipping Information</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={shippingInfo.fullName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={shippingInfo.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                      placeholder="03XX-XXXXXXX"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Address *
                    </label>
                    <textarea
                      name="address"
                      value={shippingInfo.address}
                      onChange={handleInputChange}
                      required
                      rows="3"
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                      placeholder="House no., Street, Area"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={shippingInfo.city}
                        onChange={handleInputChange}
                        required
                        className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., Lahore"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        name="postalCode"
                        value={shippingInfo.postalCode}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="Optional"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5">
                <h2 className="text-xl font-semibold text-white mb-4">Payment Method</h2>
                
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 bg-[#0a0a0a] border border-white/10 rounded-lg cursor-pointer hover:border-[#99744A]/30 transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={paymentMethod === 'online'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4 text-[#99744A] focus:ring-[#99744A]"
                    />
                    <div>
                      <div className="text-white font-medium">Online Transfer</div>
                      <div className="text-xs text-gray-400">Bank transfer or online payment</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 bg-[#0a0a0a] border border-white/10 rounded-lg cursor-pointer hover:border-[#99744A]/30 transition-colors">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-4 h-4 text-[#99744A] focus:ring-[#99744A]"
                    />
                    <div>
                      <div className="text-white font-medium">Cash on Delivery</div>
                      <div className="text-xs text-gray-400">Pay when you receive the order</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={processing || productItems.length === 0}
                className="w-full py-4 bg-[#99744A] hover:bg-[#7d5f3d] text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? 'Processing...' : `Place Order - PKR ${calculateTotal().toLocaleString()}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-[#1c1c1c] rounded-lg p-6 border border-white/5 sticky top-24">
              <h2 className="text-xl font-semibold text-white mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                {productItems.map((item) => (
                  <div key={item._id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h3 className="text-white text-sm font-medium truncate">{item.name}</h3>
                      <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                      <p className="text-[#99744A] text-sm font-semibold">
                        PKR {(item.price * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {cartItems.length > productItems.length && (
                <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded">
                  <p className="text-xs text-yellow-400">
                    Note: Animals in cart require direct contact with seller
                  </p>
                </div>
              )}

              <div className="border-t border-white/10 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-white">PKR {calculateTotal().toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Shipping</span>
                  <span className="text-white">Calculated by vendor</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between">
                  <span className="text-white font-semibold">Total</span>
                  <span className="text-[#99744A] font-bold text-lg">
                    PKR {calculateTotal().toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
