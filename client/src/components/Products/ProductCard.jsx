import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FaHeart,
  FaBalanceScale,
  FaShoppingCart,
  FaStar,
  FaSpinner,
} from "react-icons/fa";
import { toast } from "react-toastify";

import { addToCart, fetchCart } from "../../store/slices/cartSlice";
import {
  fetchWishlist,
  toggleWishlistItem,
} from "../../store/slices/wishListSlice";
import { toggleCompare } from "../../store/slices/compareSlice";

const IMG_URL = import.meta.env.VITE_IMG_URL;

const ProductCard = ({ product, onViewDetails }) => {
  const dispatch = useDispatch();

  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);

  // Redux state
  const wishlistItems = useSelector((state) => state.wishlist.items || []);
  const cartItemsRaw = useSelector((state) => state.cart.items || []);
  const compareItems = useSelector((state) => state.compare.items || []);
  const reviewCounts = useSelector((state) => state.reviews.reviewCounts);

  // ✅ Ensure cartItems is always an array
  const cartItems = Array.isArray(cartItemsRaw) ? cartItemsRaw : [];
  const productId = product.id || product._id;

  // Get review count with fallback
  const getReviewCount = () => {
    return reviewCounts[productId] || product.reviewCount || 0;
  };

  const isInWishlist = wishlistItems.some((item) => {
    const id = item._id || item.product?._id || item.productId || item;
    return id === productId;
  });

  // Safely find the item in cart
  const cartItem = cartItems.find((item) => {
    const id = item.product?._id || item.productId || item._id;
    return id === productId;
  });
  const cartQuantity = cartItem?.quantity || 0;

  const isInCompare = compareItems.some(
    (item) => (item.id || item._id) === productId
  );

  const handleAddToCart = async (e) => {
    e.stopPropagation();

    if (product.stock <= 0) return toast.error("Out of stock");
    if (cartQuantity >= product.stock)
      return toast.error(`Only ${product.stock} available`);

    setIsAddingToCart(true);
    try {
      await dispatch(
        addToCart({
          productId,
          quantity: 1,
          price: product.price || 0,
          discountPrice: product.oldPrice || product.discountPrice || 0,
          product,
        })
      ).unwrap();

      dispatch(fetchCart());
      toast.success(`${product.name || product.title} added to cart!`);
    } catch (err) {
      toast.error(err?.message || "Failed to add to cart");
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlistToggle = async (e) => {
    e.stopPropagation();
    if (isWishlistLoading) return;

    setIsWishlistLoading(true);
    try {
      await dispatch(toggleWishlistItem(productId)).unwrap();
      dispatch(fetchWishlist());
      toast[isInWishlist ? "info" : "success"](
        `${product.name || product.title} ${
          isInWishlist ? "removed" : "added"
        } from wishlist`
      );
    } catch {
      toast.error("Failed to update wishlist");
    } finally {
      setIsWishlistLoading(false);
    }
  };
  console.log(product);

  const handleCompareToggle = (e) => {
    e.stopPropagation();
    dispatch(toggleCompare(product));
    toast.info(
      `${product.name || product.title} ${
        isInCompare ? "removed from" : "added to"
      } compare`
    );
  };

  const handleViewDetails = () => onViewDetails?.(product);

  return (
    <div
      onClick={handleViewDetails}
      className="bg-white shadow-sm hover:shadow-lg transition-all p-4 relative group h-full flex flex-col cursor-pointer rounded-lg border border-gray-100 hover:border-yellow-200"
      style={{ minHeight: "480px" }} // Fixed height for consistent alignment
    >
      {/* SALE Badge */}
      {product.oldPrice > product.price && (
        <div className="absolute top-4 left-4 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
          SALE
        </div>
      )}

      {/* Out of Stock */}
      {product.stock <= 0 && (
        <div className="absolute top-4 right-4 bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded z-10">
          OUT OF STOCK
        </div>
      )}

      {/* Image Container - Fixed height */}
      <div className="relative w-full h-48 flex items-center justify-center overflow-hidden rounded-lg bg-gray-100 mb-4">
        <img
          src={`${IMG_URL}${product.img}`}
          alt={product.name || product.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => (e.target.src = "/placeholder-image.jpg")}
        />

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock <= 0 || isAddingToCart}
          className={`absolute bottom-3 right-3 flex items-center rounded-full px-3 py-2 shadow-md transition-all duration-300
            ${
              product.stock <= 0
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : cartQuantity > 0
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-yellow-500 text-white hover:bg-yellow-600"
            }
            ${isAddingToCart ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isAddingToCart ? (
            <FaSpinner className="animate-spin" />
          ) : (
            <FaShoppingCart />
          )}
          <span className="ml-2 opacity-0 max-w-0 group-hover:opacity-100 group-hover:max-w-xs transition-all duration-300 whitespace-nowrap text-sm">
            {cartQuantity > 0 ? "Add More" : "Add to Cart"}
          </span>
        </button>
      </div>

      {/* Product Info - Fixed height container */}
      <div className="flex-grow flex flex-col">
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 mb-2 group-hover:text-yellow-700 transition-colors min-h-[40px] flex items-start">
          {product.title || product.name}
        </h3>
  
        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={
                  i < Math.floor(product.rating || 0)
                    ? "fill-current"
                    : "text-gray-300"
                }
                size={14}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500">
            {product.rating ? product.rating.toFixed(1) : "0.0"} (
            {getReviewCount()})
          </span>
        </div>
        {/* Price */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg font-bold text-gray-900">
            ${(product.price || 0).toFixed(2)}
          </span>
          {product.oldPrice > product.price && (
            <span className="text-sm text-gray-400 line-through">
              ${(product.oldPrice || 0).toFixed(2)}
            </span>
          )}
        </div>
        {/* Stock */}
        <div className="mb-2">
          <span
            className={`text-xs font-medium ${
              product.stock > 10
                ? "text-green-600"
                : product.stock > 0
                ? "text-yellow-600"
                : "text-red-600"
            }`}
          >
            {product.stock > 10
              ? "In Stock"
              : product.stock > 0
              ? `Only ${product.stock} left`
              : "Out of Stock"}
            {cartQuantity > 0 && ` (${cartQuantity} in cart)`}
          </span>
        </div>
        {/* Description - Fixed height */}
        <p className="text-xs text-gray-500 line-clamp-2 flex-grow mb-4 min-h-[32px]">
          {product.description || "No description available"}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mt-auto pt-3 border-t border-gray-100">
        <div className="flex justify-between">
          <button
            onClick={handleWishlistToggle}
            disabled={isWishlistLoading}
            className={`flex items-center gap-1 text-xs transition-colors ${
              isInWishlist
                ? "text-red-600 font-medium"
                : "text-gray-500 hover:text-red-500"
            } ${isWishlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {isWishlistLoading ? (
              <FaSpinner className="animate-spin" size={12} />
            ) : (
              <FaHeart
                size={12}
                className={isInWishlist ? "fill-current" : ""}
              />
            )}
            <span className="hidden sm:inline ml-1">
              {isInWishlist ? "In Wishlist" : "Wishlist"}
            </span>
          </button>

          <button
            onClick={handleCompareToggle}
            className={`flex items-center gap-1 text-xs transition-colors ${
              isInCompare
                ? "text-blue-600 font-medium"
                : "text-gray-500 hover:text-blue-500"
            }`}
          >
            <FaBalanceScale size={12} />
            <span className="hidden sm:inline ml-1">
              {isInCompare ? "Comparing" : "Compare"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
