
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const CartItem = memo(({ item, isUpdating, isActionDisabled, onUpdate }) => {
  const isDiscounted =
    item.discountPrice != null && item.discountPrice < item.price;
  const discountPercent = isDiscounted
    ? Math.round(((item.price - item.discountPrice) / item.price) * 100)
    : 0;
  const itemTotal = (
    (item.discountPrice ?? item.price) * item.quantity
  ).toFixed(2);

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 flex flex-col sm:flex-row gap-5">
      {/* Image */}
      <div className="w-full sm:w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
        <img
          src={item.images?.[0]}
          alt={item.title}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {item.title}
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {item.category?.categoryName || "Product"}
          </p>

          <p
            className={`text-sm mt-2 ${item.stock > 0 ? "text-green-600" : "text-red-500"
              }`}
          >
            {item.stock > 0 ? "In Stock" : "Out of Stock"}
          </p>
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 mt-4">
          <span className="text-xl font-bold text-gray-900">
            ₹{item.discountPrice ?? item.price}
          </span>

          {isDiscounted && (
            <>
              <span className="text-sm text-gray-400 line-through">
                ₹{item.price}
              </span>

              <span className="text-sm text-green-600 font-medium">
                {discountPercent}% OFF
              </span>
            </>
          )}
        </div>

        <p className="text-sm font-medium text-gray-700 mt-3">
          Total: ₹{itemTotal}
        </p>
      </div>

      {/* Quantity */}
      <div className="flex sm:flex-col items-center justify-between gap-3">
        <span className="text-sm text-gray-500">Quantity</span>

        <div className="flex items-center border rounded-lg">
          <button
            onClick={() => onUpdate(item._id, "decrease")}
            disabled={item.quantity <= 1 || isActionDisabled}
            className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          >
            -
          </button>

          <span className="px-3 py-2 border-x">{item.quantity}</span>

          <button
            onClick={() => onUpdate(item._id, "increase")}
            disabled={item.quantity >= item.stock || isActionDisabled}
            className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <button
          onClick={() => onUpdate(item._id, "remove")}
          disabled={isActionDisabled}
          className="text-red-500 text-sm hover:text-red-700 disabled:opacity-40"
        >
          {isUpdating ? "Removing..." : "Remove"}
        </button>
      </div>
    </div>
  );
});

CartItem.displayName = "CartItem";

const Cart = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchCart = useCallback(async (showLoading = true) => {
    if (!BACKEND_URL) {
      setErrorMessage("Backend URL is not configured.");
      setLoading(false);
      return;
    }

    if (showLoading) setLoading(true);
    setErrorMessage("");

    try {
      const { data } = await axios.get(
        `${BACKEND_URL}/auth/cart`,
        { withCredentials: true }
      );

      if (!data.success) {
        throw new Error(data.message || "Unable to fetch cart");
      }

      setCart(Array.isArray(data.cart) ? data.cart : []);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: { from: "/cart" },
        });
      } else {
        setErrorMessage(
          error.response?.data?.message ||
          error.message ||
          "Unable to fetch cart"
        );
      }
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const fetchOnMount = window.setTimeout(() => {
      fetchCart();
    }, 0);

    return () => window.clearTimeout(fetchOnMount);
  }, [fetchCart]);

  const updateCartItem = useCallback(
    async (productId, action) => {
      if (updatingId !== null || checkoutLoading) return;
      if (!BACKEND_URL) {
        setErrorMessage("Backend URL is not configured.");
        return;
      }

      setErrorMessage("");
      setUpdatingId(productId);

      try {
        const url = `${BACKEND_URL}/auth/cart/${action}/${productId}`;
        const request =
          action === "remove"
            ? axios.delete(url, { withCredentials: true })
            : axios.patch(url, {}, { withCredentials: true });
        const { data } = await request;

        if (!data.success) {
          throw new Error(data.message || "Unable to update cart");
        }

        window.dispatchEvent(new Event("cartUpdated"));
        await fetchCart(false);
      } catch (error) {
        if (error.response?.status === 401) {
          navigate("/login", { state: { from: "/cart" } });
        } else {
          setErrorMessage(
            error.response?.data?.message ||
            error.message ||
            "Unable to update cart"
          );
        }
      } finally {
        setUpdatingId(null);
      }
    },
    [updatingId, checkoutLoading, fetchCart, navigate]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((total, item) => {
        const price = Number(item.discountPrice ?? item.price) || 0;
        const quantity = Number(item.quantity) || 0;
        return total + price * quantity;
      }, 0),
    [cart]
  );

  const totalItems = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
      ),
    [cart]
  );

  const handleCheckout = useCallback(async () => {
    if (!cart.length) return;
    if (updatingId !== null || checkoutLoading) return;
    if (!BACKEND_URL) {
      setErrorMessage("Backend URL is not configured.");
      return;
    }

    try {
      setCheckoutLoading(true);
      setErrorMessage("");

      const orderProducts = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));

      const { data } = await axios.post(
        `${BACKEND_URL}/product/createOrder`,
        { products: orderProducts },
        { withCredentials: true }
      );

      if (!data.success) {
        throw new Error(data.message || "Order creation failed");
      }

      let cartClearError = "";
      try {
        const { data: cartData } = await axios.get(`${BACKEND_URL}/auth/cart`, {
          withCredentials: true,
        });

        if (!cartData.success || !Array.isArray(cartData.cart)) {
          throw new Error(cartData.message || "Unable to reload cart");
        }

        for (const item of cartData.cart) {
          const { data: removeResponse } = await axios.delete(
            `${BACKEND_URL}/auth/cart/remove/${item._id}`,
            { withCredentials: true }
          );

          if (!removeResponse.success) {
            throw new Error(removeResponse.message || "Unable to clear cart");
          }
        }
      } catch (clearError) {
        cartClearError =
          clearError.response?.data?.message ||
          clearError.message ||
          "Unable to clear cart";
      }

      setCart([]);
      window.dispatchEvent(new Event("cartUpdated"));

      if (cartClearError) {
        window.alert(`Order placed, but the cart could not be fully cleared: ${cartClearError}`);
      }

      navigate("/order");
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: { from: "/cart" },
        });
      } else {
        setErrorMessage(
          error.response?.data?.message ||
          error.message ||
          "Order creation failed"
        );
      }
    } finally {
      setCheckoutLoading(false);
    }
  }, [cart, checkoutLoading, updatingId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading Cart...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-3xl font-bold text-gray-800 mb-8">
          Shopping Cart
        </h1>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
            {loading === false && cart.length === 0 && (
              <button
                type="button"
                onClick={() => fetchCart()}
                className="ml-3 font-semibold underline"
              >
                Try again
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Cart Products */}
          <div className="lg:col-span-2 space-y-5">

            {cart.map((item) => (
              <CartItem
                key={item._id}
                item={item}
                isUpdating={updatingId === item._id}
                isActionDisabled={updatingId !== null || checkoutLoading}
                onUpdate={updateCartItem}
              />
            ))}

            {/* Empty Cart */}
            {cart.length === 0 && (
              <div className="bg-white rounded-xl p-12 text-center">
                <h2 className="text-xl font-semibold text-gray-700">
                  Your Cart is Empty
                </h2>

                <p className="text-gray-500 mt-2">
                  Add some products to your cart.
                </p>

                <button
                  onClick={() => navigate("/")}
                  className="mt-5 cursor-pointer bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-5">

              <h2 className="text-xl font-bold text-gray-800 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4">

                <div className="flex justify-between text-gray-600">
                  <span>Items</span>
                  <span>{totalItems}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>

                <div className="border-t pt-4 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={
                  cart.length === 0 || checkoutLoading || updatingId !== null
                }
                className="w-full bg-black text-white py-3 rounded-lg mt-6 font-semibold hover:bg-gray-800 transition disabled:opacity-50 cursor-pointer"
              >
                {checkoutLoading ? "Processing..." : "Proceed"}
              </button>

              <p className="text-center text-xs text-gray-400 mt-4">
                Secure checkout guaranteed
              </p>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Cart;
