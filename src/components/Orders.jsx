import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

const formatPrice = (price) => {
  const amount = Number(price);
  return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : "$0.00";
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  processing: "bg-blue-50 text-blue-700 ring-blue-200",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  delivered: "bg-green-50 text-green-700 ring-green-200",
  completed: "bg-green-50 text-green-700 ring-green-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const style =
    STATUS_STYLES[String(status).toLowerCase()] ||
    "bg-gray-50 text-gray-700 ring-gray-200";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium capitalize ring-1 ring-inset sm:text-sm ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};

const OrderSkeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white">
    <div className="flex items-center justify-between border-b border-gray-100 p-4 sm:p-6">
      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-gray-200" />
        <div className="h-4 w-40 rounded bg-gray-200" />
      </div>
      <div className="h-7 w-20 rounded-full bg-gray-200" />
    </div>
    <div className="flex gap-4 p-4 sm:p-6">
      <div className="h-20 w-20 rounded-xl bg-gray-200 sm:h-24 sm:w-24" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-1/3 rounded bg-gray-200" />
      </div>
    </div>
  </div>
);

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchOrders = useCallback(
    async (isMountedRef = { current: true }) => {
      setLoading(true);
      setError("");

      if (!BACKEND_URL) {
        setError("Backend URL is not configured.");
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`${BACKEND_URL}/product/my-orders`, {
          withCredentials: true,
        });

        if (!data.success) {
          throw new Error(data.message || "Could not load orders.");
        }

        if (isMountedRef.current) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          navigate("/login", { state: { from: "/order" } });
          return;
        }

        if (isMountedRef.current) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Could not load your orders."
          );
        }
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    const isMountedRef = { current: true };
    fetchOrders(isMountedRef);
    return () => {
      isMountedRef.current = false;
    };
  }, [fetchOrders]);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto w-full max-w-4xl">
        {/* Page heading */}
        <div className="mb-6 flex flex-col gap-1 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-gray-500 sm:text-base">
              Track and manage your orders.
            </p>
          </div>

          {!loading && !error && orders.length > 0 && (
            <p className="text-sm font-medium text-gray-500">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="space-y-5" aria-busy="true" aria-live="polite">
            <OrderSkeleton />
            <OrderSkeleton />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-start gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div>
              <h2 className="font-semibold text-red-800">
                We couldn't load your orders
              </h2>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => fetchOrders()}
              className="shrink-0 cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center sm:py-16">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-3xl">
              📦
            </div>
            <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
              You haven't placed any orders yet
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
              Your orders will appear here after checkout.
            </p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-6 cursor-pointer rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:text-base"
            >
              Continue shopping
            </button>
          </div>
        )}

        {/* Orders list */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5 sm:space-y-6">
            {orders.map((order) => {
              const itemCount =
                order.products?.reduce(
                  (sum, item) => sum + (Number(item.quantity) || 0),
                  0
                ) || 0;

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  {/* Header */}
                  <header className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-400">
                        Order ID
                      </p>
                      <h2 className="mt-0.5 break-all font-mono text-sm font-semibold text-gray-900 sm:text-base">
                        #{order._id}
                      </h2>
                      <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                        Placed on {formatDate(order.createdAt)}
                        {itemCount > 0 &&
                          ` · ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                      </p>
                    </div>

                    <StatusBadge status={order.status} />
                  </header>

                  {/* Products */}
                  <ul className="divide-y divide-gray-100 px-4 sm:px-6">
                    {order.products?.map((item, index) => (
                      <li
                        key={`${order._id}-${item.product?._id || index}`}
                        className="flex gap-3 py-4 sm:gap-5 sm:py-5"
                      >
                        {/* Image (fixed size, no layout jump) */}
                        <div className="">
                          {item.product?.images?.[0] ? (
                            <img
                              src={item.product.images[0]}
                              alt={item.title || "Ordered product"}
                              loading="lazy"
                              width={100}
                              className=""
                            />
                          ) : (
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] text-gray-400 sm:text-xs">
                              No image
                            </span>
                          )}
                        </div>

                        {/* Info + price */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center sm:gap-6">
                          <div className="min-w-0">
                            <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 sm:text-base">
                              {item.title || "Product"}
                            </h3>
                            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                              Qty {item.quantity} × {formatPrice(item.price)}
                            </p>
                          </div>

                          <p className="text-sm font-bold text-gray-900 sm:text-base sm:text-right">
                            {formatPrice(item.total)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Footer */}
                  <footer className="flex items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-4 py-4 sm:px-6 sm:py-5">
                    <span className="text-sm font-medium text-gray-600 sm:text-base">
                      Order total
                    </span>
                    <span className="text-lg font-bold text-gray-900 sm:text-xl">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default Orders;

