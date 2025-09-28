import React from 'react';
import Banner from '../components/Home/Banner';
import ProductTabs from '../components/Home/ProductTabs';
import TreadmillCategoryMenu from '../components/Home/CategoryMenu';
import EllipticalCategoryMenu from '../components/Home/EllipticalCategoryMenu';
import TrendingProduct from '../components/Home/TrendingProduct';
import PromoBanner from '../components/Home/PromoBanner';
import RowingMachineCategoryMenu from '../components/Home/RowingMachineCategoryMenu';
import FeaturedProducts from '../components/Home/FeaturedProducts';

const Home = () => {
  return (
    <div className="space-y-12">
      {/* Banner Section */}
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <Banner />
      </div>
      {/* Product Tabs */}
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <ProductTabs />
      </div>
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <PromoBanner />
      </div>
      {/* Treadmill Category */}
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <TreadmillCategoryMenu />
      </div>
      {/* Elliptical Category */}
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <EllipticalCategoryMenu />
      </div>
      {/* Trending Products */}
      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <TrendingProduct />
      </div>

      <div className="container mx-auto px-4 md:px-16 lg:px-18">
        <RowingMachineCategoryMenu />
      </div>
    </div>
  );
};

export default Home;
