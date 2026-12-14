import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Heart, ArrowLeft } from "lucide-react";
import ProductCard from "./ProductCard.jsx";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const WhisList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchWishlist = async () => {
      if (!BACKEND_URL) {
        if (isMounted) {
          setError("Backend URL is not configured");
          setLoading(false);
        }
        return;
      }

      try {
        if (isMounted) {
          setLoading(true);
          setError(null);
        }

        const { data } = await axios.get(
          `${BACKEND_URL}/product/getAllProducts`,
          {
            withCredentials: true,
          }
        );

        if (isMounted) {
          if (data?.success && Array.isArray(data.products)) {
            const filtered = data.products.filter((p) =>
              Boolean(p?.whisList ?? p?.wishList ?? p?.wishlist)
            );
            setProducts(filtered);
          } else {
            setProducts([]);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Failed to fetch wishlist products"
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // Refresh when an item is added or removed from wishlist
  useEffect(() => {
    const handleWishlistUpdated = () => {
      setRefreshKey((prev) => prev + 1);
    };

    window.addEventListener("wishlistUpdated", handleWishlistUpdated);
    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdated);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-current" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            My Wishlist
          </h1>
        </div>
        <span className="text-sm font-medium text-gray-500">
          {products.length} {products.length === 1 ? "Item" : "Items"}
        </span>
      </div>

      {error && (
        <div className="my-4 p-4 text-sm text-red-700 bg-red-100 rounded-lg">
          {error}
        </div>
      )}

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="mx-auto h-16 w-16 text-gray-300 stroke-1" />
          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            Your wishlist is empty
          </h2>
          <p className="mt-2 text-sm text-gray-500 max-w-sm mx-auto">
            Explore our collections and tap the heart icon on any product to save it here!
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition duration-200 shadow-md font-medium cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Link>
          </div>
        </div>
      ) : (
        /* Products Grid */
        <section className="mt-8 grid grid-cols-1 mx-auto gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p?._id} data={p} />
          ))}
        </section>
      )}
    </div>
  );
};

export default WhisList;
