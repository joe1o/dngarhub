import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const EditProduct = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [mandis, setMandis] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    description: '',
    mandi: '',
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  const productCategories = [
    { id: 'feed', name: 'Feed & Nutrition' },
    { id: 'medicine', name: 'Medicine & Healthcare' },
    { id: 'equipment', name: 'Equipment & Tools' },
    { id: 'accessory', name: 'Accessories' },
    { id: 'other', name: 'Other' },
  ];

  useEffect(() => {
    fetchProduct();
    fetchMandis();
  }, [id]);

  const fetchMandis = async () => {
    try {
      const response = await api.get('/api/mandis');
      if (response.data.success) {
        setMandis(response.data.mandis);
      }
    } catch (error) {
      console.error('Error fetching mandis:', error);
    }
  };

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/api/products/${id}`);
      if (response.data.success) {
        const product = response.data.product;
        setFormData({
          name: product.name,
          category: product.category,
          price: product.price,
          stock: product.stock,
          description: product.description || '',
          mandi: product.mandi?._id || product.mandi || '',
        });
        setExistingImages(product.images || []);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      alert(error.response?.data?.message || 'Error loading product');
      navigate('/my-products');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const totalImages = existingImages.length + newImages.length + files.length;
    
    if (totalImages > 5) {
      alert('Maximum 5 images allowed in total');
      return;
    }

    setNewImages([...newImages, ...files]);

    // Create previews
    const previews = files.map(file => URL.createObjectURL(file));
    setNewImagePreviews([...newImagePreviews, ...previews]);
  };

  const removeExistingImage = (index) => {
    setExistingImages(existingImages.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImages(newImages.filter((_, i) => i !== index));
    setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      alert('Please fill in all required fields');
      return;
    }

    const totalImages = existingImages.length + newImages.length;
    if (totalImages === 0) {
      alert('Please keep at least one image');
      return;
    }

    setSaving(true);
    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('category', formData.category);
      submitData.append('price', formData.price);
      submitData.append('stockQuantity', formData.stock);
      submitData.append('description', formData.description);
      
      if (formData.mandi) {
        submitData.append('mandi', formData.mandi);
      }
      
      // Send existing images as JSON
      submitData.append('existingImages', JSON.stringify(existingImages));

      // Add new images
      newImages.forEach((image) => {
        submitData.append('images', image);
      });

      const response = await api.put(`/api/products/${id}`, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        alert('Product updated successfully!');
        navigate('/my-products');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert(error.response?.data?.message || 'Error updating product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-[#0a0a0a]">
        <Sidebar />
        <div className="flex-1 ml-20 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#99744A] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading product...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8 max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Edit Product</h1>
            <p className="text-gray-400">Update your product listing details</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Name */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <label className="block text-white font-semibold mb-2">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:ring-1 focus:ring-[#99744A] transition-all"
                placeholder="Enter product name"
                required
              />
            </div>

            {/* Category */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <label className="block text-white font-semibold mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg text-white focus:border-[#99744A] focus:ring-1 focus:ring-[#99744A] transition-all"
                required
              >
                <option value="">Select category</option>
                {productCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price and Stock */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
                <label className="block text-white font-semibold mb-2">
                  Price (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:ring-1 focus:ring-[#99744A] transition-all"
                  placeholder="0"
                  required
                  min="0"
                />
              </div>

              <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
                <label className="block text-white font-semibold mb-2">
                  Stock Available <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:ring-1 focus:ring-[#99744A] transition-all"
                  placeholder="0"
                  required
                  min="0"
                />
              </div>
            </div>

            {/* Mandi Selection */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <label className="block text-white font-semibold mb-2">
                Mandi <span className="text-gray-500 text-sm font-normal">(Optional)</span>
              </label>
              <select
                value={formData.mandi}
                onChange={(e) => setFormData({ ...formData, mandi: e.target.value })}
                className="w-full px-4 py-3 bg-[#1c1c1c] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] hover:border-white/20 transition-colors"
              >
                <option value="">Select a Mandi (Optional)</option>
                {mandis.map((mandi) => (
                  <option key={mandi._id} value={mandi._id}>
                    {mandi.name} - {mandi.location}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <label className="block text-white font-semibold mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:border-[#99744A] focus:ring-1 focus:ring-[#99744A] transition-all resize-none"
                placeholder="Describe your product..."
                rows="4"
              />
            </div>

            {/* Images */}
            <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-6">
              <label className="block text-white font-semibold mb-4">
                Product Images <span className="text-red-500">*</span>
                <span className="text-sm text-gray-400 font-normal ml-2">
                  (Max 5, {existingImages.length + newImages.length}/5 used)
                </span>
              </label>

              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400 mb-2">Current Images:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {existingImages.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={img}
                          alt={`Product ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* New Images */}
              {newImagePreviews.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-gray-400 mb-2">New Images:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {newImagePreviews.map((preview, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={preview}
                          alt={`New ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-white/10"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload New Images */}
              {existingImages.length + newImages.length < 5 && (
                <div>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-lg hover:border-[#99744A] transition-all cursor-pointer group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg className="w-10 h-10 mb-3 text-gray-400 group-hover:text-[#99744A] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <p className="mb-2 text-sm text-gray-400">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG (MAX. 5 images)</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/my-products')}
                className="flex-1 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors border border-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 bg-[#99744A] hover:bg-[#7d5f3d] text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Updating...' : 'Update Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProduct;
