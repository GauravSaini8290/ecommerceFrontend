
import { useContext, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { Context } from "../context/Context.jsx";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const ProductCard = ({ data }) => {
  const navigate = useNavigate();
  const { addToCart } = useContext(Context);
  const [loading, setLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [isWishlist, setIsWishlist] = useState(
    Boolean(data?.whisList ?? data?.wishlist)
  );
  const [feedback, setFeedback] = useState(null);

  const discount =
    data?.price && data?.discountPrice
      ? Math.round(
          ((data.price - data.discountPrice) / data.price) * 100
        )
      : 0;

  const handleWishlistToggle = async (e) => {
    e.stopPropagation();
    if (wishlistLoading) return;

    if (!BACKEND_URL) {
      setFeedback({
        type: "error",
        message: "Backend URL is not configured.",
      });
      return;
    }

    const endpoint = isWishlist
      ? `${BACKEND_URL}/product/removeFromWishlist/${data?._id}`
      : `${BACKEND_URL}/product/addToWishlist/${data?._id}`;

    try {
      setWishlistLoading(true);
      setFeedback(null);

      const { data: response } = await axios.patch(
        endpoint,
        {},
        {
          withCredentials: true,
        }
      );

      if (response.success) {
        const nextState = !isWishlist;
        setIsWishlist(nextState);
        setFeedback({
          type: "success",
          message:
            response.message ||
            (nextState
              ? "Added to wishlist successfully"
              : "Removed from wishlist successfully"),
        });
        window.dispatchEvent(new Event("wishlistUpdated"));
      }
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: { from: window.location.pathname },
        });
      } else {
        setFeedback({
          type: "error",
          message:
            error.response?.data?.message ||
            error.message ||
            (isWishlist
              ? "Unable to remove from wishlist"
              : "Unable to add to wishlist"),
        });
      }
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleClick = async () => {
    if (loading) return;

    if (!BACKEND_URL) {
      setFeedback({
        type: "error",
        message: "Backend URL is not configured.",
      });
      return;
    }

    try {
      setLoading(true);
      setFeedback(null);

      const { data: response } = await axios.post(
        `${BACKEND_URL}/auth/add-to-cart`,
        {
          productId: data._id,
          quantity: 1,
        },
        {
          withCredentials: true,
        }
      );

      if (!response.success) {
        setFeedback({
          type: "error",
          message: response.message || "Unable to add product",
        });
        return;
      }

      addToCart(data);
      window.dispatchEvent(new Event("cartUpdated"));
      setFeedback({ type: "success", message: "Product added to cart!" });
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: { from: window.location.pathname },
        });
      } else {
        setFeedback({
          type: "error",
          message:
            error.response?.data?.message ||
            error.message ||
            "Unable to add product",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      <div
        className="relative flex h-52 items-center justify-center bg-gray-50 p-4 cursor-pointer"
        onClick={() => navigate(`/product/${data?._id}`)}
      >
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-red-500 px-3 py-1 text-sm font-semibold text-white">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          aria-label={isWishlist ? "In Wishlist" : "Add to Wishlist"}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-xs transition hover:bg-white hover:scale-110 active:scale-95 cursor-pointer disabled:opacity-50"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isWishlist
                ? "fill-red-500 text-red-500"
                : "text-gray-500 hover:text-red-500"
            }`}
          />
        </button>

        <img
          loading="lazy"
          src={data?.images?.[0]}
          alt={data?.title}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
        />
      </div>

      <div className="p-4">
        <p className="mb-1 text-xs font-medium text-orange-500">
          {data?.category?.categoryName}
        </p>

        <h2 className="truncate text-lg font-bold text-gray-800">
          {data?.title}
        </h2>

        <div className="mt-3 flex items-center gap-2">
          <p className="text-xl font-bold text-gray-900">
            ₹{data?.discountPrice ?? data?.price}
          </p>

          {data?.discountPrice < data?.price && (
            <p className="text-sm text-gray-400 line-through">
              ₹{data?.price}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="text-yellow-500">⭐ {data?.rating}</p>

          <p
            className={`font-medium ${
              data?.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            {data?.stock > 0
              ? `Stock: ${data.stock}`
              : "Out of Stock"}
          </p>
        </div>

        <button
          onClick={handleClick}
          disabled={!data?.stock || loading}
          className="mt-4 w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300 cursor-pointer"
        >
          {loading ? "Adding..." : "Add To Cart"}
        </button>
        {feedback && (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mt-2 text-sm ${
              feedback.type === "error" ? "text-red-600" : "text-green-600"
            }`}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
