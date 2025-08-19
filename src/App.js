import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";

import "bootstrap/dist/css/bootstrap.min.css";
import ProductDetail from "./pages/ProductDetail";
import Profile from "./pages/Profile";
import Cart from "./pages/Cart";
import CreateAccount from "./pages/CreateAccount";
import Login from "./pages/Login";
import AddManageProduct from "./pages/AddManageProduct";
import ShopInfo from "./pages/ShopInfo";
import CreateAdmin from "./pages/CreateAdmin";
import MyAccount from "./pages/MyAccount";
import AdminPanel from "./pages/AdminPanel";
import { RequireAdmin, RequireAuth } from "./routes/PrivateRoute";
import AdminProducts from "./pages/AdminProducts";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";

const App = () => {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Header />
        <main className="flex-fill">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/register" element={<CreateAccount />} />
            <Route path="/register-admin" element={<CreateAdmin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/addManageProduct" element={<AddManageProduct />} />
            <Route path="/shopinfo" element={<ShopInfo />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />

            {/* Customer account (must be logged in; optionally exclude admins) */}
            <Route element={<RequireAuth />}>
              {/* If you want only true customers, use <RequireCustomer /> instead */}
              <Route path="/my-account" element={<MyAccount />} />
            </Route>

            {/* Admin area */}
            <Route element={<RequireAdmin />}>
              <Route path="/admin-panel" element={<AdminPanel />} />
              <Route path="/admin-panel/products" element={<AdminProducts />} />
              {/* more admin routes here */}
            </Route>
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
