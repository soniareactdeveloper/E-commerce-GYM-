import { Route, Routes } from "react-router";
import "./App.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Public pages
import Home from "./pages/Home";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

// Auth pages
import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";
import AuthPage from "./pages/AuthPage";
import ResetPassword from "./pages/ResetPassword";
import ForgotPassword from "./pages/ForgetPassword";
import TrackOrder from "./pages/TrackOrder";
import VerifyOtp from "./pages/Verify-otp";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Admin/Dashboard";
import EditProduct from "./pages/Admin/EditProduct";
import ManageOrders from "./pages/Admin/ManageOrders";
import ManageUsers from "./pages/Admin/ManageUsers";
import ManageCategories from "./pages/Admin/ManageCategories";
import ManageProducts from "./pages/Admin/ManageProducts";
import CreateProduct from "./pages/Admin/AddProduct";
import AddCategory from "./pages/Admin/AddCategory";
import EditCategory from "./pages/Admin/EditCategory";
import Profile from "./pages/Users/Profile";
import Orders from "./pages/Users/Orders";
import WishList from "./pages/Users/WishList";
import UserLayout from "./layouts/UserLayout";
import EditOrder from "./pages/Admin/EditOrder";
import ViewOrder from "./pages/Admin/OrderDetails";
import ProductDescription from "./components/Products/ProductDescription";
import CartPage from "./pages/Product/Cart";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { fetchCart } from "./store/slices/cartSlice";
import Checkout from "./pages/Product/CheckOut";
import ProductsPage from "./pages/Product/ProductsPage";
import OrderConfirmation from "./pages/Product/OrderConfirmation";
import Compare from "./components/Compare/Compare";
import Wishlist from "./pages/Product/Wishlist";
import EllipticalCategoryMenu from "./components/Home/EllipticalCategoryMenu";
import EllipticalCategoryPage from "./components/Home/EllipticalCategoryPage";
import EllipticalExplorePage from "./components/Home/EllipticalExplorePage";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="product/:slug" element={<ProductDescription />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route
            path="order-confirmation/:orderId"
            element={<OrderConfirmation />}
          />
          <Route path="products" element={<ProductsPage />} />
          <Route path="compare" element={<Compare />} />
          <Route path="/ellipticals" element={<EllipticalCategoryMenu />} />
          <Route
            path="/ellipticals/:categorySlug"
            element={<EllipticalCategoryPage />}
          />
          <Route
            path="/ellipticals/explore/:optionSlug"
            element={<EllipticalExplorePage />}
          />

          {/* <Route path="categories/:id" element={<CategoryProducts />} />
          <Route path="search" element={<Search />} /> */}
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="my-account" element={<AuthPage />} />
          <Route path="forget-password" element={<ForgotPassword />} />
          <Route path="otp-verify" element={<VerifyOtp />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="track-order" element={<TrackOrder />} />
        </Route>

        {/* User Routes (Protected) */}
        <Route path="profile" element={<UserLayout />}>
          <Route index element={<Profile />} />
          <Route path="orders" element={<Orders />} />
          <Route path="wishlist" element={<WishList />} />
        </Route>

        {/* Admin Routes (Protected) */}
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<ManageProducts />} />
          <Route path="products/new" element={<CreateProduct />} />
          <Route path="products/edit/:id" element={<EditProduct />} />
          <Route path="orders" element={<ManageOrders />} />
          <Route path="orders/:id" element={<ViewOrder />} />
          <Route path="orders/edit/:id" element={<EditOrder />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="categories" element={<ManageCategories />} />
          <Route path="categories/new" element={<AddCategory />} />
          <Route path="categories/edit/:id" element={<EditCategory />} />
        </Route>

        {/* Fallback (404) */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
