import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const MyProducts = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null });
  const [detailModal, setDetailModal] = useState({ show: false, product: null });
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/products/vendor/my-products');
      if (response.data.success) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      alert(error.response?.data?.message || 'Error loading products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await api.delete(`/api/products/${deleteModal.id}`);
      if (response.data.success) {
        alert('Product deleted successfully');
        setDeleteModal({ show: false, id: null });
        fetchProducts();
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert(error.response?.data?.message || 'Error deleting product');
    }
  };

  const filteredProducts = products.filter((product) => {
    if (filter === 'all') return true;
    return product.status === filter;
  });

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">My Products</h1>
              <p className="text-gray-400">Manage your product listings</p>
            </div>
            <button
              onClick={() => navigate('/add-listing')}
              className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
            >
              + Add New Product
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-4 mb-6 overflow-x-auto">
            {['all', 'active'].map((status) => (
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
                    ({products.filter((p) => p.status === status).length})
                  </span>
                )}
                {status === 'all' && (
                  <span className="ml-2 text-sm opacity-70">({products.length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-400">Loading products...</p>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-12 text-center">
              <div className="text-6xl mb-4">📦</div>
              <h3 className="text-xl font-semibold text-white mb-2">No products found</h3>
              <p className="text-gray-400 mb-6">
                {filter === 'all'
                  ? "You haven't created any product listings yet"
                  : `No ${filter} products`}
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => navigate('/add-listing')}
                  className="px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                >
                  Create Your First Product
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  onClick={(e) => {
                    // Don't open modal if clicking on buttons
                    if (e.target.closest('button')) return;
                    setDetailModal({ show: true, product });
                    setSelectedImage(0);
                  }}
                  className="bg-[#1c1c1c] rounded-lg border border-white/5 overflow-hidden hover:border-[#99744A]/50 transition-all group cursor-pointer"
                >
                  {/* Image */}
                  <div className="relative h-48 bg-[#0a0a0a] overflow-hidden">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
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
                            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                          />
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="mb-3">
                      <h3 className="text-lg font-semibold text-white mb-1">
                        {product.name || 'Unknown Product'}
                      </h3>
                      <p className="text-sm text-gray-400 capitalize">
                        {product.category}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-2xl font-bold text-[#99744A]">
                          PKR {product.price?.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">Stock: {product.stock || 0}</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/edit-product/${product._id}`);
                        }}
                        className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteModal({ show: true, id: product._id });
                        }}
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
            <h3 className="text-xl font-bold text-white mb-2">Delete Product</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this product? This action cannot be undone.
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
      {detailModal.show && detailModal.product && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1c1c1c] rounded-lg border border-white/10 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#1c1c1c] border-b border-white/10 p-6 flex items-center justify-between z-10">
              <h3 className="text-2xl font-bold text-white">{detailModal.product.name}</h3>
              <button
                onClick={() => setDetailModal({ show: false, product: null })}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Images */}
                <div>
                  {detailModal.product.images && detailModal.product.images.length > 0 && (
                    <>
                      <div className="relative h-80 bg-white/5 rounded-lg overflow-hidden mb-4">
                        <img
                          src={detailModal.product.images[selectedImage]}
                          alt={detailModal.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {detailModal.product.images.length > 1 && (
                        <div className="flex gap-2 overflow-x-auto pb-2">
                          {detailModal.product.images.map((img, idx) => (
                            <button
                              key={idx}
                              onClick={() => setSelectedImage(idx)}
                              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                                selectedImage === idx
                                  ? 'border-[#99744A]'
                                  : 'border-white/10 hover:border-white/30'
                              }`}
                            >
                              <img src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-4">
                  <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <div className="text-3xl font-bold text-[#99744A] mb-2">
                      PKR {detailModal.product.price?.toLocaleString()}
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400">Category</div>
                        <div className="text-white font-medium capitalize">{detailModal.product.category}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Stock Available</div>
                        <div className="text-white font-medium">{detailModal.product.stock || 0}</div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {detailModal.product.description && (
                    <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                      <h4 className="text-white font-semibold mb-2">Description</h4>
                      <p className="text-gray-400 text-sm whitespace-pre-wrap">{detailModal.product.description}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/edit-product/${detailModal.product._id}`);
                      }}
                      className="flex-1 px-4 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailModal({ show: false, product: null });
                        setDeleteModal({ show: true, id: detailModal.product._id });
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

export default MyProducts;
