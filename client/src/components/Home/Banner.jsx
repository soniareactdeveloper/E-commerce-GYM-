import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import RelatedProduct from './RelatedProduct';

// Preload images for smooth transitions
const preloadImages = (srcArray) => {
  srcArray.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
};

const Banner = () => {
  const gymProducts = [
    {
      title: 'Professional Gym Equipment',
      subtitle: 'Commercial Grade Quality',
      price: '$1,299.99',
      cta: 'Shop Equipment',
      slug: 'professional-gym-equipment',
      bgImage:
        'https://ie.interatletika.com/iblock/ac0/ac0b31584df7a02fefa6e14c8e5579d0/pump-set.jpg',
      features: ['Commercial Grade', 'Lifetime Warranty', 'Free Assembly'],
    },
    {
      title: 'Weightlifting Package',
      subtitle: 'Complete Home Gym Solution',
      price: '$899.99',
      cta: 'View Package',
      slug: 'weightlifting-package',
      bgImage:
        'https://cdn.shopify.com/s/files/1/0028/0235/2194/files/VERVE_Black_Olympic_Bumper_Plates.jpg',
      features: ['Olympic Barbell', 'Bumper Plates', 'Power Rack'],
    },
    {
      title: 'Cardio Machines Sale',
      subtitle: 'Limited Time Offer',
      price: '$699.99',
      cta: 'Shop Cardio',
      slug: 'cardio-machines',
      bgImage:
        'https://www.primalstrength.com/cdn/shop/files/PRIMAL_TREADMILL.jpg?v=1681830256',
      features: ['Treadmills', 'Exercise Bikes', 'Ellipticals'],
    },
    {
      title: 'Functional Training',
      subtitle: 'Versatile Workout Solutions',
      price: '$499.99',
      cta: 'Explore Gear',
      slug: 'functional-training',
      bgImage:
        'https://assets.roguefitness.com/f_auto,q_auto,c_limit,w_521,b_rgb:f8f8f8/catalog/Conditioning/Strength%20Equipment/Kettlebells/IP0670/IP0670-H_j6gkfw.png',
      features: ['Kettlebells', 'Battle Ropes', 'Plyo Boxes'],
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(1);

  // Preload images on component mount
  useEffect(() => {
    const imageSources = gymProducts.map((product) => product.bgImage);
    preloadImages(imageSources);
  }, []);

  // Auto-advance banner
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % gymProducts.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [gymProducts.length, isPaused]);

  const goToSlide = useCallback(
    (newIndex) => {
      setDirection(newIndex > currentIndex ? 1 : -1);
      setCurrentIndex(newIndex);
    },
    [currentIndex]
  );

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % gymProducts.length);
  }, [gymProducts.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentIndex(
      (prev) => (prev - 1 + gymProducts.length) % gymProducts.length
    );
  }, [gymProducts.length]);

  const currentProduct = gymProducts[currentIndex];

  return (
    <section className="w-full py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row items-center lg:items-stretch gap-4 lg:gap-6 max-w-7xl mx-auto">
        {/* Main Banner Section */}
        <div
          className="flex-2/3 relative overflow-hidden h-60 md:h-80 lg:h-[400px] flex items-center justify-center lg:justify-start min-w-[280px] group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          style={{
            backgroundImage: `url(${currentProduct.bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/70 via-gray-800/50 to-gray-900/40"></div>

          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 
            text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 
            backdrop-blur-sm z-20"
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
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={nextSlide}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/40 hover:bg-black/60 
            text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 
            backdrop-blur-sm z-20"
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
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Content */}
          <div className="relative z-10 w-full max-w-lg space-y-3 lg:space-y-4 text-center lg:text-left p-4 sm:p-6 lg:p-8">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentProduct.slug}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction * 50,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                exit={{
                  opacity: 0,
                  x: direction * -50,
                }}
                transition={{
                  duration: 0.6,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
                className="space-y-3 lg:space-y-4"
              >
                {/* Title */}
                <motion.h1
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight drop-shadow-lg"
                >
                  {currentProduct.title}
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="text-sm sm:text-base md:text-lg text-gray-200 font-medium drop-shadow"
                >
                  {currentProduct.subtitle}
                </motion.p>

                {/* Features List */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.4 }}
                  className="flex flex-wrap gap-2"
                >
                  {currentProduct.features.map((feature, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-white/10 backdrop-blur-sm text-white/90 px-2 py-1 
                      rounded-full text-xs font-medium border border-white/20"
                    >
                      ✓ {feature}
                    </span>
                  ))}
                </motion.div>

                {/* Price */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-2"
                >
                  <span className="text-gray-200 text-lg sm:text-xl">
                    Starting at
                  </span>
                  <span className="text-yellow-400 text-2xl sm:text-3xl font-bold drop-shadow-lg">
                    {currentProduct.price}
                  </span>
                </motion.div>

                {/* CTA Button */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="pt-2"
                >
                  <Link
                    to={`/product/${currentProduct.slug}`}
                    className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 
                    text-white font-semibold px-6 py-3 rounded-xl shadow-lg 
                    transition-all duration-300 transform hover:scale-105 hover:shadow-yellow-400/25
                    text-base sm:text-lg relative overflow-hidden group"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      {currentProduct.cta}
                      <svg
                        className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </span>
                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Progress Indicators */}
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
            {gymProducts.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToSlide(idx)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex
                    ? 'bg-white w-6'
                    : 'bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Related Product Section */}
        <div className="flex-1/3 flex justify-center items-center min-w-[280px] lg:min-w-[320px]">
          <RelatedProduct currentProduct={currentProduct} />
        </div>
      </div>
    </section>
  );
};

export default Banner;
