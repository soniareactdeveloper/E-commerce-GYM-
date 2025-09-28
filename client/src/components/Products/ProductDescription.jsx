import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { Helmet } from 'react-helmet';
import {
  FaHeart,
  FaShare,
  FaStar,
  FaShoppingCart,
  FaTruck,
  FaShieldAlt,
  FaUndo,
  FaCheck,
  FaPlus,
  FaMinus,
  FaFacebook,
  FaTwitter,
  FaPinterest,
  FaLinkedin,
  FaWhatsapp,
  FaArrowRight,
  FaBalanceScale,
  FaEye,
  FaSpinner,
  FaInfoCircle,
} from 'react-icons/fa';
import { categoryAPI, productAPI, cartAPI } from '../../service/api';
import { toast } from 'react-toastify';
import { fetchCart } from '../../store/slices/cartSlice';
import { useDispatch, useSelector } from 'react-redux';
import Review from './Review';

const ProductDescription = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const dispatch = useDispatch();

  // Get cart state safely
  const cartState = useSelector((state) => state.cart);
  const cartItems = Array.isArray(cartState?.items) ? cartState.items : [];

  const IMG_URL = import.meta.env.VITE_IMG_URL;

  useEffect(() => {
    if (slug) {
      fetchProduct();
      fetchCategories();
      fetchLatestProducts();
    }
  }, [slug]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getProduct(slug);
      console.log('Full Product API Response:', response);

      // Handle different response structures
      const productData = response.product || response.data || response;
      console.log('Processed Product Data:', productData);

      setProduct(productData);

      // Fetch related products if category exists
      if (productData.category?._id || productData.category) {
        fetchRelatedProducts(productData.category?._id || productData.category);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      toast.error('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getCategories();
      setCategories(response.categories || response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchLatestProducts = async () => {
    try {
      const response = await productAPI.getProducts({
        limit: 5,
        sort: '-createdAt',
      });
      setLatestProducts(response.products || response.data || []);
    } catch (error) {
      console.error('Error fetching latest products:', error);
    }
  };

  const fetchRelatedProducts = async (categoryId) => {
    try {
      const response = await productAPI.getProducts({
        category: categoryId,
        limit: 4,
      });
      const currentProductId = product?._id;
      const related = (response.products || response.data || [])
        .filter((p) => p._id !== currentProductId)
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (error) {
      console.error('Error fetching related products:', error);
    }
  };

  // Helper function to get specifications
  const getSpecifications = () => {
    if (!product) return {};

    // Check various possible locations for specifications
    const specs =
      product.specifications ||
      product.specs ||
      product.technicalSpecifications ||
      product.technicalSpecs ||
      product.features ||
      {};

    console.log('Product Specifications:', specs);
    return specs;
  };

  // Helper function to get description
  const getDescription = () => {
    if (!product) return '';

    const description =
      product.fullDescription ||
      product.description ||
      product.longDescription ||
      product.details ||
      'No description available.';

    return description;
  };

  // Helper function to get features
  const getFeatures = () => {
    if (!product) return [];

    const features =
      product.features || product.keyFeatures || product.highlights || [];

    // If features is an object, convert to array
    if (typeof features === 'object' && !Array.isArray(features)) {
      return Object.entries(features).map(
        ([key, value]) =>
          `${key.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${value}`
      );
    }

    return features;
  };

  // Helper function to get all images
  const getAllImages = () => {
    if (!product) return [];

    const images = [];

    // Add main image
    if (product.mainImage) {
      images.push(product.mainImage);
    }

    // Add sub images
    if (product.subImages && Array.isArray(product.subImages)) {
      images.push(...product.subImages);
    }

    // Add additional images if they exist
    if (product.images && Array.isArray(product.images)) {
      images.push(...product.images);
    }

    // Filter out null/undefined images and ensure they have url property
    return images.filter((img) => img && (img.url || img));
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    try {
      setAddingToCart(true);

      const cartData = {
        productId: product._id,
        quantity: quantity,
        price: product.price,
        discountPrice: product.discountPrice || 0,
        product: {
          _id: product._id,
          title: product.title,
          mainImage: product.mainImage,
          stock: product.stock,
          brand: product.brand,
        },
      };

      // ONLY make the API call - remove the Redux dispatch
      const response = await cartAPI.addToCart(cartData);
      console.log(response);

      // Then refresh the entire cart from server to ensure consistency
      await dispatch(fetchCart());

      toast.success(`${product.title} added to cart successfully!`);

      // Reset quantity after adding to cart
      setQuantity(1);
    } catch (error) {
      console.error('Add to cart error:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Failed to add product to cart';
      toast.error(errorMessage);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleQuickAddToCart = async (relatedProduct) => {
    if (!relatedProduct || relatedProduct.stock <= 0) {
      toast.error('Product is out of stock');
      return;
    }

    try {
      const cartData = {
        productId: relatedProduct._id,
        quantity: 1,
        price: relatedProduct.price,
        discountPrice: relatedProduct.discountPrice || 0,
        product: {
          _id: relatedProduct._id,
          title: relatedProduct.title,
          mainImage: relatedProduct.mainImage,
          stock: relatedProduct.stock,
          brand: relatedProduct.brand,
        },
      };

      // ONLY make the API call - remove the Redux dispatch
      await cartAPI.addToCart(cartData);

      // Refresh cart from server
      await dispatch(fetchCart());

      toast.success(`${relatedProduct.title} added to cart!`);
    } catch (error) {
      console.error('Quick add to cart error:', error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'Failed to add product to cart';
      toast.error(errorMessage);
    }
  };

  const handleAddToWishlist = async () => {
    try {
      setIsWishlisted(!isWishlisted);
      toast.success(
        !isWishlisted ? 'Added to wishlist!' : 'Removed from wishlist'
      );
    } catch (error) {
      console.error('Wishlist error:', error);
      toast.error('Failed to update wishlist');
    }
  };

  const handleCompare = () => {
    toast.info('Compare feature coming soon!');
  };

  const handleShare = (platform) => {
    const shareUrl = window.location.href;
    const title = product?.title || 'Check out this product';
    const description = product?.description || 'Amazing product';

    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        shareUrl
      )}&quote=${encodeURIComponent(title)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        shareUrl
      )}&text=${encodeURIComponent(title)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        shareUrl
      )}&summary=${encodeURIComponent(description)}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(
        shareUrl
      )}&description=${encodeURIComponent(title)}&media=${encodeURIComponent(
        product?.mainImage?.url ? `${IMG_URL}${product.mainImage.url}` : ''
      )}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(
        `${title} - ${description} ${shareUrl}`
      )}`,
    };

    if (shareUrls[platform]) {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  // Get current cart quantity for this product
  const getCurrentCartQuantity = () => {
    try {
      const cartItem = cartItems.find((item) => {
        const itemProductId = item.product?._id || item.productId || item._id;
        return itemProductId === product?._id;
      });
      return cartItem?.quantity || 0;
    } catch (error) {
      console.warn('Error getting cart quantity:', error);
      return 0;
    }
  };

  const currentCartQuantity = getCurrentCartQuantity();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h2>
          <Link
            to="/products"
            className="text-yellow-600 hover:text-yellow-700 font-medium"
          >
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const images = getAllImages();
  const discountPercentage =
    product.discountPrice && product.price
      ? Math.round(
          ((product.price - product.discountPrice) / product.price) * 100
        )
      : 0;

  const seoTitle =
    product.seo?.title || `${product.title} - ${product.brand || 'Shop'}`;
  const seoDescription =
    product.seo?.description ||
    product.description ||
    `Buy ${product.title} at best price`;

  // Responsive Sidebar Components
  const CategoriesSidebar = () => (
    <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 mb-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
        <span className="w-1 h-6 bg-yellow-500 mr-3 rounded-full"></span>
        All Categories
      </h3>
      <div className="space-y-2">
        {categories.slice(0, 8).map((category) => (
          <Link
            key={category._id}
            to={`/category/${category.slug}`}
            className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <span className="text-gray-700 group-hover:text-yellow-600 text-sm sm:text-base">
              {category.name}
            </span>
            <FaArrowRight className="text-gray-400 group-hover:text-yellow-600 text-xs" />
          </Link>
        ))}
      </div>
    </div>
  );

  const LatestProductsSidebar = () => (
    <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
        <span className="w-1 h-6 bg-blue-500 mr-3 rounded-full"></span>
        Latest Products
      </h3>
      <div className="space-y-3 sm:space-y-4">
        {latestProducts.map((latestProduct) => (
          <Link
            key={latestProduct._id}
            to={`/product/${latestProduct.slug}`}
            className="flex items-center space-x-3 p-2 sm:p-3 rounded-lg hover:bg-gray-50 transition-colors group"
          >
            <img
              src={
                latestProduct.mainImage?.url
                  ? `${IMG_URL}${latestProduct.mainImage.url}`
                  : latestProduct.mainImage
                  ? `${IMG_URL}${latestProduct.mainImage}`
                  : '/placeholder-image.jpg'
              }
              alt={latestProduct.title}
              className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg"
              onError={(e) => {
                e.target.src = '/placeholder-image.jpg';
              }}
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate group-hover:text-yellow-600">
                {latestProduct.title}
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm font-bold text-yellow-600">
                  $
                  {(
                    latestProduct.discountPrice ||
                    latestProduct.price ||
                    0
                  ).toFixed(2)}
                </span>
                {latestProduct.discountPrice && (
                  <span className="text-xs text-gray-400 line-through">
                    ${(latestProduct.price || 0).toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  const ProductActions = () => (
    <div className="flex flex-wrap gap-3 mb-6">
      <button
        onClick={handleAddToWishlist}
        className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base ${
          isWishlisted
            ? 'bg-red-50 text-red-600 border border-red-200'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        }`}
      >
        <FaHeart className={isWishlisted ? 'fill-current' : ''} />
        <span className="hidden sm:inline">
          {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
        </span>
      </button>

      <button
        onClick={handleCompare}
        className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors text-sm sm:text-base"
      >
        <FaBalanceScale />
        <span className="hidden sm:inline">Compare</span>
      </button>

      <div className="flex items-center space-x-2">
        <span className="text-gray-600 text-sm sm:text-base">Share:</span>
        <div className="flex space-x-2">
          {['facebook', 'twitter', 'whatsapp', 'linkedin', 'pinterest'].map(
            (platform) => (
              <button
                key={platform}
                onClick={() => handleShare(platform)}
                className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                title={`Share on ${platform}`}
              >
                {platform === 'facebook' && <FaFacebook />}
                {platform === 'twitter' && <FaTwitter />}
                {platform === 'whatsapp' && <FaWhatsapp />}
                {platform === 'linkedin' && <FaLinkedin />}
                {platform === 'pinterest' && <FaPinterest />}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );

  // Tab Content Components
  const DescriptionTab = () => {
    const description = getDescription();
    const features = getFeatures();
    const specifications = getSpecifications();

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
            Product Description
          </h3>
          <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {description}
            </p>
          </div>
        </div>

        {features.length > 0 && (
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              Key Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 bg-white p-4 rounded-lg border border-gray-200"
                >
                  <FaCheck
                    className="text-green-500 mt-1 flex-shrink-0"
                    size={14}
                  />
                  <span className="text-gray-700 text-sm sm:text-base">
                    {typeof feature === 'string'
                      ? feature
                      : JSON.stringify(feature)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {Object.keys(specifications).length > 0 && (
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">
              Main Specifications
            </h3>
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              {Object.entries(specifications)
                .slice(0, 6)
                .map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between items-center py-3 px-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                  >
                    <span className="font-medium text-gray-700 capitalize text-sm sm:text-base">
                      {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </span>
                    <span className="text-gray-900 font-medium text-sm sm:text-base">
                      {typeof value === 'string'
                        ? value
                        : JSON.stringify(value)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const SpecificationsTab = () => {
    const specifications = getSpecifications();

    return (
      <div className="space-y-6">
        <h3 className="text-lg sm:text-xl font-bold text-gray-900">
          Technical Specifications
        </h3>

        {Object.keys(specifications).length > 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {Object.entries(specifications).map(([key, value]) => (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 px-6 border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
              >
                <span className="font-medium text-gray-700 capitalize text-sm sm:text-base mb-1 sm:mb-0">
                  {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                </span>
                <span className="text-gray-900 text-sm sm:text-base">
                  {typeof value === 'string' ? value : JSON.stringify(value)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <FaInfoCircle className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-500 text-lg mb-2">
              No specifications available
            </p>
            <p className="text-gray-400 text-sm">
              Technical specifications for this product are not currently
              available.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="product" />
        {images[0] && (
          <meta
            property="og:image"
            content={`${IMG_URL}${images[0].url || images[0]}`}
          />
        )}
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-8 flex-wrap">
            <Link to="/" className="hover:text-yellow-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link
              to="/products"
              className="hover:text-yellow-600 transition-colors"
            >
              Products
            </Link>
            <span>/</span>
            <Link
              to={`/category/${product.category?.slug}`}
              className="hover:text-yellow-600 transition-colors"
            >
              {product.category?.name || 'Category'}
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium truncate max-w-[150px] sm:max-w-none">
              {product.title}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-8">
            {/* Left Sidebar - Hidden on mobile, visible on lg+ */}
            <div className="hidden lg:block lg:col-span-1 space-y-6">
              <CategoriesSidebar />
              <LatestProductsSidebar />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-8 mb-6 sm:mb-8">
                {/* Product Images */}
                <div className="space-y-3 sm:space-y-4">
                  <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
                    <div className="relative">
                      {imageLoading && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-yellow-500"></div>
                        </div>
                      )}
                      <img
                        src={
                          images[selectedImage]?.url
                            ? `${IMG_URL}${images[selectedImage].url}`
                            : images[selectedImage]
                            ? `${IMG_URL}${images[selectedImage]}`
                            : '/placeholder-image.jpg'
                        }
                        alt={product.title}
                        className={`w-full h-48 sm:h-80 lg:h-96 object-cover rounded-xl ${
                          imageLoading ? 'opacity-0' : 'opacity-100'
                        }`}
                        onLoad={() => setImageLoading(false)}
                        onError={(e) => {
                          e.target.src = '/placeholder-image.jpg';
                          setImageLoading(false);
                        }}
                      />
                      {discountPercentage > 0 && (
                        <div className="absolute top-3 sm:top-4 left-3 sm:left-4 bg-red-500 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                          -{discountPercentage}%
                        </div>
                      )}
                    </div>
                  </div>

                  {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 sm:gap-4">
                      {images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedImage(index)}
                          className={`bg-white rounded-xl shadow-sm p-1 sm:p-2 border-2 transition-all ${
                            selectedImage === index
                              ? 'border-yellow-500'
                              : 'border-transparent hover:border-gray-300'
                          }`}
                        >
                          <img
                            src={
                              image?.url
                                ? `${IMG_URL}${image.url}`
                                : image
                                ? `${IMG_URL}${image}`
                                : '/placeholder-image.jpg'
                            }
                            alt={`${product.title} ${index + 1}`}
                            className="w-full h-16 sm:h-20 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.src = '/placeholder-image.jpg';
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
                  <div className="mb-4">
                    <span className="text-xs sm:text-sm text-gray-500 uppercase tracking-wider font-medium">
                      {product.brand || 'Generic Brand'}
                    </span>
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mt-2 leading-tight">
                      {product.title}
                    </h1>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mt-3 space-y-2 sm:space-y-0">
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <FaStar
                            key={i}
                            className={`${
                              i <
                              Math.floor(
                                product.ratings?.average || product.rating || 0
                              )
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                            size={14}
                          />
                        ))}
                        <span className="text-xs sm:text-sm text-gray-600 ml-2">
                          ({product.ratings?.count || product.reviewCount || 0}{' '}
                          reviews)
                        </span>
                      </div>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.stock > 0
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {product.stock > 0
                          ? `In Stock (${product.stock})`
                          : 'Out of Stock'}
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 rounded-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 space-y-2 sm:space-y-0">
                      <span className="text-2xl sm:text-3xl font-bold text-gray-900">
                        $
                        {(product.discountPrice || product.price || 0).toFixed(
                          2
                        )}
                      </span>
                      {product.discountPrice && product.price && (
                        <>
                          <span className="text-lg sm:text-xl text-gray-400 line-through">
                            ${(product.price || 0).toFixed(2)}
                          </span>
                          <span className="bg-red-100 text-red-600 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                            Save $
                            {(
                              product.price - product.discountPrice || 0
                            ).toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600 mt-2">
                      SKU: {product.sku || 'N/A'}
                    </p>
                    {currentCartQuantity > 0 && (
                      <p className="text-xs sm:text-sm text-green-600 mt-1">
                        {currentCartQuantity} in your cart
                      </p>
                    )}
                  </div>

                  {/* Short Description */}
                  <p className="text-gray-600 mb-4 sm:mb-6 leading-relaxed line-clamp-3 text-sm sm:text-base">
                    {getDescription()}
                  </p>

                  <ProductActions />

                  {/* Quantity and Add to Cart */}
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      <span className="text-sm font-semibold text-gray-700">
                        Quantity:
                      </span>
                      <div className="flex items-center border border-gray-300 rounded-xl">
                        <button
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="px-3 sm:px-4 py-2 sm:py-3 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={quantity <= 1}
                        >
                          <FaMinus size={12} />
                        </button>
                        <span className="px-4 sm:px-6 py-2 sm:py-3 border-x border-gray-300 font-semibold text-sm sm:text-base min-w-[40px] text-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => setQuantity(quantity + 1)}
                          className="px-3 sm:px-4 py-2 sm:py-3 text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={quantity >= product.stock}
                        >
                          <FaPlus size={12} />
                        </button>
                      </div>
                      <span className="text-xs sm:text-sm text-gray-500">
                        Max: {product.stock}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleAddToCart}
                        disabled={product.stock <= 0 || addingToCart}
                        className={`flex-1 py-3 sm:py-4 px-6 rounded-xl font-semibold transition-all flex items-center justify-center space-x-3 ${
                          product.stock > 0 && !addingToCart
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:from-yellow-600 hover:to-orange-600 shadow-lg hover:shadow-xl'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {addingToCart ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            <span>Adding...</span>
                          </>
                        ) : (
                          <>
                            <FaShoppingCart />
                            <span>
                              {product.stock > 0
                                ? 'Add to Cart'
                                : 'Out of Stock'}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Trust Features */}
                  <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
                    <div className="text-center">
                      <FaTruck className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mx-auto mb-1 sm:mb-2" />
                      <p className="text-xs text-gray-600 font-medium">
                        Free Shipping
                      </p>
                    </div>
                    <div className="text-center">
                      <FaUndo className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-1 sm:mb-2" />
                      <p className="text-xs text-gray-600 font-medium">
                        30-Day Returns
                      </p>
                    </div>
                    <div className="text-center">
                      <FaShieldAlt className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500 mx-auto mb-1 sm:mb-2" />
                      <p className="text-xs text-gray-600 font-medium">
                        2-Year Warranty
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Sidebar - Visible on mobile, hidden on lg+ */}
              <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <CategoriesSidebar />
                <LatestProductsSidebar />
              </div>

              {/* Product Details Tabs */}
              <div className="bg-white rounded-2xl shadow-lg mb-6 sm:mb-8">
                <div className="border-b border-gray-200">
                  <nav className="flex overflow-x-auto">
                    {[
                      {
                        id: 'description',
                        label: 'Description',
                        icon: FaEye,
                      },
                      { id: 'specs', label: 'Specifications', icon: FaCheck },
                      {
                        id: 'reviews',
                        label: `Reviews (${
                          product.ratings?.count || product.reviewCount || 0
                        })`,
                        icon: FaStar,
                      },
                    ].map((tab) => {
                      const IconComponent = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center space-x-2 px-4 sm:px-6 py-3 sm:py-4 border-b-2 font-medium text-sm whitespace-nowrap ${
                            activeTab === tab.id
                              ? 'border-yellow-500 text-yellow-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          <IconComponent size={14} />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="p-4 sm:p-8">
                  {activeTab === 'description' && <DescriptionTab />}
                  {activeTab === 'specs' && <SpecificationsTab />}
                  {activeTab === 'reviews' && (
                    <Review productId={product._id} />
                  )}
                </div>
              </div>

              {/* Related Products */}
              {relatedProducts.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-0">
                      Related Products
                    </h2>
                    <Link
                      to={`/category/${product.category?.slug}`}
                      className="text-yellow-600 hover:text-yellow-700 font-semibold flex items-center space-x-2 text-sm sm:text-base"
                    >
                      <span>View All</span>
                      <FaArrowRight />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {relatedProducts.map((relatedProduct) => (
                      <div key={relatedProduct._id} className="group">
                        <div className="bg-gray-50 rounded-xl p-3 sm:p-4 group-hover:shadow-lg transition-all h-full flex flex-col">
                          <Link
                            to={`/product/${relatedProduct.slug}`}
                            className="flex-grow"
                          >
                            <div className="relative overflow-hidden rounded-lg mb-3 sm:mb-4">
                              <img
                                src={
                                  relatedProduct.mainImage?.url
                                    ? `${IMG_URL}${relatedProduct.mainImage.url}`
                                    : relatedProduct.mainImage
                                    ? `${IMG_URL}${relatedProduct.mainImage}`
                                    : '/placeholder-image.jpg'
                                }
                                alt={relatedProduct.title}
                                className="w-full h-32 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  e.target.src = '/placeholder-image.jpg';
                                }}
                              />
                              {relatedProduct.discountPrice &&
                                relatedProduct.price && (
                                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">
                                    -
                                    {Math.round(
                                      ((relatedProduct.price -
                                        relatedProduct.discountPrice) /
                                        relatedProduct.price) *
                                        100
                                    )}
                                    %
                                  </div>
                                )}
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-yellow-600 text-sm sm:text-base">
                              {relatedProduct.title}
                            </h3>
                          </Link>
                          <div className="flex items-center justify-between mt-auto">
                            <div>
                              <span className="text-base sm:text-lg font-bold text-gray-900">
                                $
                                {(
                                  relatedProduct.discountPrice ||
                                  relatedProduct.price ||
                                  0
                                ).toFixed(2)}
                              </span>
                              {relatedProduct.discountPrice && (
                                <span className="text-xs sm:text-sm text-gray-400 line-through ml-2">
                                  ${(relatedProduct.price || 0).toFixed(2)}
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() =>
                                handleQuickAddToCart(relatedProduct)
                              }
                              disabled={relatedProduct.stock <= 0}
                              className={`opacity-0 group-hover:opacity-100 p-2 rounded-full transition-all ${
                                relatedProduct.stock > 0
                                  ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                              }`}
                              title={
                                relatedProduct.stock > 0
                                  ? 'Add to cart'
                                  : 'Out of stock'
                              }
                            >
                              <FaShoppingCart size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductDescription;
