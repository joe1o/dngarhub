import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';

const AddListing = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('animal'); // 'animal' or 'product'
  const [currentStep, setCurrentStep] = useState(1);
  const [mandis, setMandis] = useState([]);
  const [formData, setFormData] = useState({
    // Animal fields
    category: '',
    images: [],
    video: null,
    breed: '',
    weight: '',
    age: '',
    gender: '',
    price: '',
    city: '',
    description: '',
    mandi: '',
    // Product fields
    productName: '',
    productCategory: '',
    brand: '',
    quantity: '',
    stock: '',
  });
  const [imagePreviews, setImagePreviews] = useState([]);
  const [videoPreviews, setVideoPreviews] = useState(null);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiResults, setAiResults] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchMandis();
  }, []);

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

  const animalCategories = [
    { id: 'cattle', name: 'Cattle' },
    { id: 'goat', name: 'Goat' },
    { id: 'sheep', name: 'Sheep' },
    { id: 'poultry', name: 'Poultry' },
    { id: 'other', name: 'Other' },
  ];

  const productCategories = [
    { id: 'feed', name: 'Feed & Nutrition' },
    { id: 'medicine', name: 'Medicine & Healthcare' },
    { id: 'equipment', name: 'Equipment & Tools' },
    { id: 'accessory', name: 'Accessories' },
    { id: 'other', name: 'Other' },
  ];

  const resetForm = () => {
    setCurrentStep(1);
    setFormData({
      category: '',
      images: [],
      video: null,
      breed: '',
      weight: '',
      age: '',
      gender: '',
      price: '',
      city: '',
      description: '',
      mandi: '',
      productName: '',
      productCategory: '',
      brand: '',
      quantity: '',
      stock: '',
    });
    setImagePreviews([]);
    setVideoPreviews(null);
    setAiResults(null);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    resetForm();
  };

  const handleCategorySelect = (category) => {
    if (activeTab === 'animal') {
      setFormData({ ...formData, category });
    } else {
      setFormData({ ...formData, productCategory: category });
    }
    setCurrentStep(2);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (formData.images.length + files.length > 5) {
      alert('You can only upload up to 5 images');
      return;
    }

    const newImages = [...formData.images, ...files];
    setFormData({ ...formData, images: newImages });

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, video: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreviews(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
    setImagePreviews(newPreviews);
  };

  const removeVideo = () => {
    setFormData({ ...formData, video: null });
    setVideoPreviews(null);
  };

  const analyzeWithAI = async () => {
    if (formData.images.length === 0) {
      alert('Please upload at least one image');
      return;
    }

    setAiAnalyzing(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', formData.images[0]);

      const response = await api.post('/api/ai/analyze', formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        setAiResults(response.data.analysis);
        setFormData({
          ...formData,
          breed: response.data.analysis.breed || '',
          weight: response.data.analysis.estimated_weight_kg || '',
        });
        setCurrentStep(3);
      }
    } catch (error) {
      console.error('AI analysis error:', error);
      alert('Error analyzing image. You can skip this step and fill details manually.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  const skipAI = () => {
    setCurrentStep(3);
  };

  const handleSubmitAnimal = async () => {
    // Validate required fields
    if (!formData.category || !formData.breed || !formData.age || !formData.gender || !formData.weight || !formData.price || !formData.city) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.images.length === 0) {
      alert('Please upload at least one image');
      return;
    }

    setUploading(true);
    try {
      const submitData = new FormData();
      submitData.append('category', formData.category);
      submitData.append('breed', formData.breed);
      submitData.append('age', formData.age);
      submitData.append('gender', formData.gender);
      submitData.append('weight', formData.weight);
      submitData.append('price', formData.price);
      submitData.append('location', formData.city);
      submitData.append('description', formData.description);

      if (formData.mandi) {
        submitData.append('mandi', formData.mandi);
      }

      formData.images.forEach((image) => {
        submitData.append('images', image);
      });

      if (formData.video) {
        submitData.append('video', formData.video);
      }

      const response = await api.post('/api/animals', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        alert('Animal listing submitted successfully! It will be reviewed by admin.');
        navigate('/my-listings');
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert(error.response?.data?.message || 'Error submitting listing');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProduct = async () => {
    // Validate required fields
    if (!formData.productCategory || !formData.productName || !formData.price || !formData.stock || !formData.quantity || !formData.city) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.images.length === 0) {
      alert('Please upload at least one image');
      return;
    }

    setUploading(true);
    try {
      const submitData = new FormData();
      submitData.append('name', formData.productName);
      submitData.append('category', formData.productCategory);
      submitData.append('price', formData.price);
      submitData.append('stockQuantity', formData.stock);
      submitData.append('description', formData.description);

      if (formData.mandi) {
        submitData.append('mandi', formData.mandi);
      }

      formData.images.forEach((image) => {
        submitData.append('images', image);
      });

      if (formData.video) {
        submitData.append('video', formData.video);
      }

      const response = await api.post('/api/products', submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.success) {
        alert('Product listing created successfully!');
        navigate('/my-listings');
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert(error.response?.data?.message || 'Error submitting product');
    } finally {
      setUploading(false);
    }
  };

  const animalSteps = [
    { number: 1, name: 'Category' },
    { number: 2, name: 'Media' },
    { number: 3, name: 'Details' },
  ];

  const productSteps = [
    { number: 1, name: 'Category' },
    { number: 2, name: 'Media' },
    { number: 3, name: 'Details' },
  ];

  const steps = activeTab === 'animal' ? animalSteps : productSteps;

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar />

      <div className="flex-1 ml-20 transition-all duration-300">
        <div className="p-8 max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Add New Listing</h1>
            <p className="text-gray-400">Sell animals or products</p>
          </div>

          {/* Tabs */}
          <div className="mb-8">
            <div className="flex gap-2 bg-[#1c1c1c] p-1 rounded-lg border border-white/5 w-fit">
              <button
                onClick={() => handleTabChange('animal')}
                className={`px-8 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'animal'
                    ? 'bg-[#99744A] text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Sell Animal
              </button>
              <button
                onClick={() => handleTabChange('product')}
                className={`px-8 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'product'
                    ? 'bg-[#99744A] text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Sell Product
              </button>
            </div>
          </div>

          {/* Stepper */}
          <div className="mb-8">
            <div className="flex items-center justify-center gap-4">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center flex-1">
                  <div className="flex items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                        currentStep >= step.number
                          ? 'bg-[#99744A] text-white'
                          : 'bg-[#1c1c1c] text-gray-500'
                      }`}
                    >
                      {step.number}
                    </div>
                    <span
                      className={`ml-2 text-sm font-medium ${
                        currentStep >= step.number ? 'text-white' : 'text-gray-500'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-4 ${
                        currentStep > step.number ? 'bg-[#99744A]' : 'bg-[#1c1c1c]'
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <div className="bg-[#1c1c1c] rounded-lg border border-white/5 p-8">
            {/* Step 1: Category Selection */}
            {currentStep === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">
                  Select {activeTab === 'animal' ? 'Animal' : 'Product'} Category
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {(activeTab === 'animal' ? animalCategories : productCategories).map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className="p-8 bg-white/5 hover:bg-[#99744A]/20 border border-white/10 hover:border-[#99744A] rounded-lg transition-all group"
                    >
                      <div className="text-white font-medium text-lg">{cat.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Media Upload */}
            {currentStep === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Upload Media</h2>

                {/* Images */}
                <div className="mb-6">
                  <label className="block text-white font-medium mb-3">
                    Images (Max 5) <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-white/10"
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {formData.images.length < 5 && (
                      <label className="w-full h-32 border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#99744A] transition-colors">
                        <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-sm text-gray-400">Add Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Video */}
                <div className="mb-8">
                  <label className="block text-white font-medium mb-3">Video (Optional)</label>
                  {videoPreviews ? (
                    <div className="relative group">
                      <video
                        src={videoPreviews}
                        controls
                        className="w-full h-48 object-cover rounded-lg border border-white/10"
                      />
                      <button
                        onClick={removeVideo}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <label className="w-full h-32 border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-[#99744A] transition-colors">
                      <svg className="w-10 h-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm text-gray-400">Add Video</span>
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* AI Analysis (only for animals) */}
                {activeTab === 'animal' && (
                  <div className="bg-[#99744A]/10 border border-[#99744A]/30 rounded-lg p-6 mb-6">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 bg-[#99744A]/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-[#99744A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-white font-semibold mb-1">AI Analysis</h3>
                        <p className="text-sm text-gray-400">
                          Let AI analyze your animal images to identify breed and estimate weight
                        </p>
                      </div>
                    </div>
                    {aiResults && (
                      <div className="bg-white/5 rounded-lg p-4 mb-4">
                        <div className="text-sm text-gray-400 mb-2">Analysis Results:</div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <span className="text-gray-400">Breed:</span>
                            <span className="text-white ml-2 font-medium">{aiResults.breed}</span>
                          </div>
                          <div>
                            <span className="text-gray-400">Weight:</span>
                            <span className="text-white ml-2 font-medium">
                              {aiResults.estimated_weight_kg} kg
                            </span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-gray-400">Confidence:</span>
                            <span className="text-white ml-2 font-medium">
                              {aiResults.confidence_score}%
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button
                        onClick={analyzeWithAI}
                        disabled={aiAnalyzing || formData.images.length === 0}
                        className="flex-1 bg-[#99744A] hover:bg-[#7d5f3d] text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {aiAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
                      </button>
                      <button
                        onClick={skipAI}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-white py-3 rounded-lg font-medium transition-colors"
                      >
                        Skip & Continue
                      </button>
                    </div>
                  </div>
                )}

                {/* Navigation (for products - no AI) */}
                {activeTab === 'product' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setCurrentStep(3)}
                      disabled={formData.images.length === 0}
                      className="flex-1 bg-[#99744A] hover:bg-[#7d5f3d] text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Continue
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Details Form - ANIMAL */}
            {currentStep === 3 && activeTab === 'animal' && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Animal Details</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Breed <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.breed}
                        onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., Holstein, Nubian"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Weight (kg) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.weight}
                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 350"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Age (months) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 24"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Gender <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="w-full px-4 py-3 bg-[#1c1c1c] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] hover:border-white/20 transition-colors"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Price (PKR) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 150000"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., Lahore"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Mandi (Seasonal Marketplace) <span className="text-gray-500 text-sm">(Optional)</span>
                      </label>
                      <select
                        value={formData.mandi}
                        onChange={(e) => setFormData({ ...formData, mandi: e.target.value })}
                        className="w-full px-4 py-3 bg-[#1c1c1c] border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] hover:border-white/20 transition-colors"
                      >
                        <option value="">No Mandi (General Listing)</option>
                        {mandis.map((mandi) => (
                          <option key={mandi._id} value={mandi._id}>
                            {mandi.name} - {mandi.location} ({new Date(mandi.startDate).toLocaleDateString()})
                          </option>
                        ))}
                      </select>
                      <p className="text-gray-500 text-sm mt-1">
                        Tag your listing to a seasonal marketplace to reach specific buyers
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">
                      Description <span className="text-gray-500 text-sm">(Optional)</span>
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows="3"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] resize-none"
                      placeholder="General description of the animal..."
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">
                      Medical Condition <span className="text-gray-500 text-sm">(Optional)</span>
                    </label>
                    <textarea
                      value={formData.medicalCondition}
                      onChange={(e) => setFormData({ ...formData, medicalCondition: e.target.value })}
                      rows="2"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] resize-none"
                      placeholder="Health status, vaccinations, any medical issues..."
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">
                      Additional Info <span className="text-gray-500 text-sm">(Optional)</span>
                    </label>
                    <textarea
                      value={formData.additionalInfo}
                      onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                      rows="2"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] resize-none"
                      placeholder="Other important information (e.g., milk production, training, etc)..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setCurrentStep(2)}
                      className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitAnimal}
                      disabled={uploading}
                      className="flex-1 bg-[#99744A] hover:bg-[#7d5f3d] text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploading ? 'Submitting...' : 'Submit for Review'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Details Form - PRODUCT */}
            {currentStep === 3 && activeTab === 'product' && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Product Details</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-white font-medium mb-2">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.productName}
                      onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                      placeholder="e.g., Premium Cattle Feed"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Brand <span className="text-gray-500 text-sm">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., Purina"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Quantity/Size <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 50kg, 1L, 100 tablets"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Stock Available <span className="text-gray-500 text-sm">(Optional)</span>
                      </label>
                      <input
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 100"
                      />
                    </div>
                    <div>
                      <label className="block text-white font-medium mb-2">
                        Price (PKR) <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                        placeholder="e.g., 5000"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A]"
                      placeholder="e.g., Lahore"
                    />
                  </div>

                  <div>
                    <label className="block text-white font-medium mb-2">
                      Mandi <span className="text-gray-500 text-sm">(Optional)</span>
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

                  <div>
                    <label className="block text-white font-medium mb-2">
                      Description <span className="text-gray-500 text-sm">(Optional)</span>
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows="4"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-[#99744A] resize-none"
                      placeholder="Product details, features, benefits..."
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setCurrentStep(2)}
                      className="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmitProduct}
                      disabled={uploading}
                      className="flex-1 bg-[#99744A] hover:bg-[#7d5f3d] text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploading ? 'Publishing...' : 'Publish Product'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddListing;
