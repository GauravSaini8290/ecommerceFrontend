import React, { useCallback, useContext, useEffect, useState } from "react";
import { IoBagOutline } from "react-icons/io5";
import { CiShoppingCart, CiHeart, CiGlass } from "react-icons/ci";
import { IoSearchOutline } from "react-icons/io5";
import axios from "axios";
import { Context } from "../context/Context";
import { useLocation, useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const Navbar = () => {
  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [whisCount, setwhisCount] = useState(0)
  const { setSearchProducts } = useContext(Context);
  const navigate = useNavigate();
  const location = useLocation();
  const isNavbar = location.pathname === "/";

  // Cart API se count laao
  const fetchCartCount = useCallback(async () => {
    if (!BACKEND_URL) return;

    try {
      const { data } = await axios.get(`${BACKEND_URL}/auth/cart`, {
        withCredentials: true,
      });

      if (data.success && Array.isArray(data.cart)) {
        setCartCount(
          data.cart.reduce(
            (total, item) => total + (Number(item.quantity) || 0),
            0
          )
        );
      } else {
        setCartCount(0);
      }
    } catch (error) {
      // 401 = login nahi hai -> count 0
      setCartCount(0);
    }
  }, []);

  // Page/route change par aur pehli baar load par count refresh karo
  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount, location.pathname]);

  // Add to cart / quantity change / remove ke baad count refresh karo
  useEffect(() => {
    const handleCartUpdated = () => fetchCartCount();
    window.addEventListener("cartUpdated", handleCartUpdated);
    return () => window.removeEventListener("cartUpdated", handleCartUpdated);
  }, [fetchCartCount]);

  // Search
  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        if (!search.trim()) {
          setSearchProducts(null);
          return;
        }

        const { data } = await axios.get(
          `${BACKEND_URL}/product/search?title=${encodeURIComponent(search)}`
        );

        if (!ignore) {
          setSearchProducts({ data });
        }
      } catch (error) {
        if (!ignore) {
          console.log(error.message);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, [search, setSearchProducts]);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  useEffect(() => {
    const getWishlistCount = async () => {
      try {
        const res = await axios.get(
          `${BACKEND_URL}/product/getWishlistProducts`,
          { withCredentials: true }
        );

        setwhisCount(res?.data?.totalWishlist || 0);
      } catch (error) {
        console.log(error);
      }
    };

    getWishlistCount();

    const handleWishlistUpdate = () => {
      getWishlistCount();
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, []);

  return (
    <nav className="w-full bg-white shadow-sm sticky top-0 z-50">
      <section className="max-w-7xl mx-auto px-4 py-3 md:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Top Row: Logo & Icons (Mobile friendly layout) */}
        <div className="flex items-center justify-between w-full md:w-auto">
          {/* Logo */}
          <div
            className="flex items-center cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="pr-2">
              <IoBagOutline size={35} className="md:w-10" />
            </div>
            <div>
              <div className="tracking-wider font-bold text-[18px] md:text-[20px]">
                SHOPLUXE
              </div>
              <p className="tracking-tighter font-bold text-[10px] md:text-[12px]">
                EVERYTHING YOU NEED
              </p>
            </div>
          </div>

          {/* Cart Icon for Mobile Screen */}
          <div className="flex items-center gap-4 md:hidden">
            <button
              className="relative hover:text-gray-500 transition cursor-pointer"
              onClick={() => navigate("/cart")}
              title="Cart"
              aria-label="Cart"
            >
              <CiShoppingCart size={26} />
              <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
            <button
              className="relative hover:text-red-500 transition cursor-pointer"
              onClick={() => navigate("/whisList")}
              title="Wishlist"
              aria-label="Wishlist"
            >
              <CiHeart size={26} />
            </button>
          </div>
        </div>

        {/* Search and Icons Row (Desktop & Tablet Layout) */}
        <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 md:gap-6">
          {/* Search Bar */}
          {isNavbar && (
            <form
              onSubmit={handleSubmit}
              className="relative w-full md:w-auto flex-1 md:flex-initial"
            >
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:w-64 border border-gray-300 rounded-full py-2 pl-4 pr-10 outline-none focus:border-black transition text-sm md:text-base"
              />
              <IoSearchOutline
                size={20}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
              />
            </form>
          )}

          {/* Cart Icon for Desktop Screen */}
          <div className="hidden md:flex items-center gap-5">
            <button
              className="relative hover:text-gray-500 transition cursor-pointer"
              onClick={() => navigate("/cart")}
              title="Cart"
              aria-label="Cart"
            >
              <CiShoppingCart size={28} />
              <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
            <button
              className="relative hover:text-red-500 transition cursor-pointer"
              onClick={() => navigate("/whisList")}
              title="Wishlist"
              aria-label="Wishlist"
            >
              <CiHeart size={28} />
              <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {whisCount}
              </span>
            </button>

          </div>
        </div>
      </section>
    </nav>
  );
};

export default Navbar;