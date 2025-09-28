import React, { useEffect, useState, useCallback } from 'react';
import { FaStar, FaTrash, FaSpinner } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchReviews,
  addReview,
  removeReview,
} from '../../store/slices/reviewSlice';

const Review = ({ productId }) => {
  const dispatch = useDispatch();
  const {
    items: reviews,
    loading,
    page,
    pages,
    total,
  } = useSelector((state) => state.reviews);

  const userInfo = useSelector((state) => state.auth);

  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  const [localLoading, setLocalLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Memoized fetch function
  const loadReviews = useCallback(
    async (pageNum = 1) => {
      if (!productId) return;

      setLocalLoading(true);
      try {
        await dispatch(
          fetchReviews({
            productId,
            page: pageNum,
            limit: 5,
          })
        ).unwrap();
      } catch (error) {
        console.error('Failed to load reviews:', error);
        if (!error.includes('Failed to fetch reviews')) {
          toast.error('Failed to load reviews');
        }
      } finally {
        setLocalLoading(false);
      }
    },
    [dispatch, productId]
  );

  // Load reviews on component mount
  useEffect(() => {
    if (productId) {
      loadReviews(1);
    }
  }, [productId, loadReviews]);

  // Submit new review
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userInfo) {
      toast.error('Please log in to submit a review');
      return;
    }

    if (!rating) {
      toast.error('Please select a rating');
      return;
    }

    if (!comment.trim()) {
      toast.error('Please write a review comment');
      return;
    }

    setSubmitting(true);
    try {
      await dispatch(
        addReview({
          productId,
          reviewData: { rating, comment: comment.trim() },
        })
      ).unwrap();

      toast.success('Review submitted successfully!');
      setComment('');
      setRating(0);
    } catch (error) {
      console.error('Review submission error:', error);
      toast.error(error || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete review - FIXED: removeReview only needs reviewId
  const handleDelete = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      await dispatch(removeReview(reviewId)).unwrap();
      toast.success('Review deleted successfully');
    } catch (error) {
      console.error('Delete review error:', error);
      toast.error(error || 'Failed to delete review');
    }
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pages) return;
    loadReviews(newPage);
  };

  // Safe review count display
  const reviewCount = total || reviews?.length || 0;

  if (!productId) {
    return (
      <div className="text-center py-8 text-gray-500">
        Product not available for reviews
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
        Customer Reviews
        {reviewCount > 0 && (
          <span className="text-sm font-normal text-gray-500 ml-2">
            ({reviewCount} review{reviewCount !== 1 ? 's' : ''})
          </span>
        )}
      </h3>

      {/* Review Form */}
      <div className="mb-8">
        {userInfo ? (
          <form
            onSubmit={handleSubmit}
            className="bg-gray-50 rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200"
          >
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Rating *
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110"
                    disabled={submitting}
                  >
                    <FaStar
                      className={`cursor-pointer ${
                        star <= rating ? 'text-yellow-400' : 'text-gray-300'
                      } ${submitting ? 'opacity-50' : ''}`}
                      size={24}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="comment"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Your Review *
              </label>
              <textarea
                id="comment"
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-colors disabled:opacity-50"
                placeholder="Share your experience with this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
                disabled={submitting}
              />
              <div className="text-xs text-gray-500 mt-1 text-right">
                {comment.length}/1000 characters
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !rating || !comment.trim()}
              className="w-full bg-yellow-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <FaSpinner className="animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Review</span>
              )}
            </button>
          </form>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
            <p className="text-yellow-800">Please log in to write a review.</p>
          </div>
        )}
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {localLoading || loading ? (
          <div className="flex justify-center py-8">
            <FaSpinner className="animate-spin text-yellow-500" size={24} />
          </div>
        ) : Array.isArray(reviews) && reviews.length > 0 ? (
          <>
            {reviews.map((review) => (
              <div
                key={review._id}
                className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 shadow-sm"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center text-white font-semibold">
                      {(review.user?.name?.charAt(0) || 'A').toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {review.user?.name || 'Anonymous Customer'}
                      </p>
                      <div className="flex items-center space-x-2">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              className={`${
                                star <= (review.rating || 0)
                                  ? 'text-yellow-400'
                                  : 'text-gray-300'
                              }`}
                              size={14}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          {review.rating || 0}.0
                        </span>
                      </div>
                    </div>
                  </div>

                  {(userInfo?.role === 'admin' ||
                    userInfo?.id === review.user?._id) && (
                    <button
                      onClick={() => handleDelete(review._id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      title="Delete review"
                      disabled={submitting}
                    >
                      <FaTrash size={14} />
                    </button>
                  )}
                </div>

                <p className="text-gray-700 leading-relaxed mb-3">
                  {review.comment}
                </p>

                <p className="text-xs text-gray-400">
                  Reviewed on{' '}
                  {new Date(review.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            ))}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1 || localLoading}
                  className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                >
                  Previous
                </button>

                <div className="flex space-x-1">
                  {[...Array(pages).keys()].map((x) => (
                    <button
                      key={x + 1}
                      onClick={() => handlePageChange(x + 1)}
                      disabled={localLoading}
                      className={`px-3 py-2 rounded-md transition-colors ${
                        page === x + 1
                          ? 'bg-yellow-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      } ${localLoading ? 'opacity-50' : ''}`}
                    >
                      {x + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= pages || localLoading}
                  className="px-3 py-2 rounded-md bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-xl">
            <FaStar className="mx-auto text-gray-300 mb-3" size={32} />
            <p className="text-gray-500 text-lg font-medium">No reviews yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Be the first to review this product!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Review;
