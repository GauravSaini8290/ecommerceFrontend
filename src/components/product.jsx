import axios from "axios";
import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/styles.min.css";
import { Context } from "../context/Context.jsx";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const Product = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(Context);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartFeedback, setCartFeedback] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${BACKEND_URL}/product/productDetail/${id}`,
        );
        setProduct(res.data.product);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (addingToCart) return;

    if (!BACKEND_URL) {
      setCartFeedback({
        type: "error",
        message: "Backend URL is not configured.",
      });
      return;
    }

    try {
      setAddingToCart(true);
      setCartFeedback(null);

      const { data } = await axios.post(
        `${BACKEND_URL}/auth/add-to-cart`,
        { productId: product._id, quantity: 1 },
        { withCredentials: true }
      );

      if (!data.success) {
        setCartFeedback({
          type: "error",
          message: data.message || "Unable to add product",
        });
        return;
      }

      addToCart(product);
      window.dispatchEvent(new Event("cartUpdated"));
      setCartFeedback({
        type: "success",
        message: "Product added to cart!",
      });
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: { from: window.location.pathname },
        });
      } else {
        setCartFeedback({
          type: "error",
          message:
            error.response?.data?.message ||
            error.message ||
            "Unable to add product",
        });
      }
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">Loading product...</div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-20 text-red-500">Product not found</div>
    );
  }

  const discount =
    product.price > product.discountPrice
      ? Math.round(
          ((product.price - product.discountPrice) / product.price) * 100,
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-12">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto mb-8 text-sm text-gray-500">
        Home / {product.category?.categoryName} /{" "}
        <span className="text-gray-900 font-medium">{product.title}</span>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-sm p-5 md:p-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          {/* Product Image */}
          <div className="relative bg-gray-50 rounded-2xl flex items-center justify-center p-8 min-h-[350px] md:min-h-[500px]">
            {discount > 0 && (
              <span className="absolute top-5 left-5 bg-red-500 text-white text-sm font-semibold px-4 py-2 rounded-full">
                {discount}% OFF
              </span>
            )}
            <InnerImageZoom
              src={product.images?.[0]}
              zoomSrc={product.images?.[0]}
              zoomType="hover"
              zoomScale={1}
              hideHint={true}
              className="w-full"
              imgAttributes={{
                alt: product.title,
                className: "w-full max-h-[420px] object-contain",
              }}
            />
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center">
            <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wider mb-3">
              {product.category?.categoryName}
            </p>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex text-yellow-400 text-lg">
                {"★".repeat(
                  Math.max(0, Math.min(5, Math.round(product.rating || 0))),
                )}
                <span className="text-gray-300">
                  {"★".repeat(
                    5 -
                      Math.max(0, Math.min(5, Math.round(product.rating || 0))),
                  )}
                </span>
              </div>
              <span className="text-gray-500 text-sm">
                {product.rating} ({product.numReviews} Reviews)
              </span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-5">
              <span className="text-3xl font-bold text-gray-900">
                ${product.discountPrice ?? product.price}
              </span>

              {discount > 0 && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    ${product.price}
                  </span>
                  <span className="text-green-600 font-semibold text-sm">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <div className="border-t border-gray-200 my-5" />

            {/* Description */}
            <h3 className="font-semibold text-gray-900 mb-2">
              Product Description
            </h3>

            <p className="text-gray-600 leading-7 mb-6">
              {product.description}
            </p>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  product.stock > 0 ? "bg-green-500" : "bg-red-500"
                }`}
              />

              <span
                className={`text-sm font-medium ${
                  product.stock > 0 ? "text-green-600" : "text-red-500"
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Product Details */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 mb-7">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">SKU</span>
                <span className="font-medium text-gray-800">{product.sku}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Brand</span>
                <span className="font-medium text-gray-800">
                  {product.brand || "N/A"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Warranty</span>
                <span className="font-medium text-gray-800">
                  {product.warranty || "N/A"}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || addingToCart}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-xl transition duration-300 shadow-lg shadow-indigo-100"
              >
                {addingToCart ? "Adding..." : "Add To Cart"}
              </button>
            </div>

            {cartFeedback && (
              <p
                role={cartFeedback.type === "error" ? "alert" : "status"}
                className={`mt-3 text-sm ${
                  cartFeedback.type === "error"
                    ? "text-red-600"
                    : "text-green-600"
                }`}
              >
                {cartFeedback.message}
              </p>
            )}

            <p className="text-xs text-gray-400 mt-5 text-center">
              Secure shopping • Quality products • Easy ordering
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Product;
