
import { useEffect, useState } from "react";
import { Context } from "./Context.jsx";



const getSavedCart = () => {
  try {
    const savedCart = localStorage.getItem("cart");

    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Cart loading error:", error);
    return [];
  }
};

const Provider = ({ children }) => {
  const [searchProducts, setSearchProducts] = useState(null);
  const [cart, setCart] = useState(getSavedCart);
 

  // Save cart to localStorage

  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Cart saving error:", error);
    }
  }, [cart]);

  // Add product
  const addToCart = (product) => {
    if (!product?._id) return;

    setCart((prevCart) => {
      const existingProduct = prevCart.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return prevCart.map((item) => {
          if (item._id === product._id) {
            const maxStock = item.stock ?? Infinity;

            if (item.quantity >= maxStock) {
              return item;
            }

            return {
              ...item,
              quantity: item.quantity + 1,
            };
          }

          return item;
        });
      }

      if (product.stock === 0) return prevCart;

      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item._id === id) {
          const maxStock = item.stock ?? Infinity;

          if (item.quantity >= maxStock) {
            return item;
          }

          return {
            ...item,
            quantity: item.quantity + 1,
          };
        }

        return item;
      })
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item._id === id) {
          return {
            ...item,
            quantity: Math.max(1, item.quantity - 1),
          };
        }

        return item;
      })
    );
  };

  // Remove product
  const removeFromCart = (id) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item._id !== id)
    );
  };

  return (
    <Context.Provider
      value={{
        searchProducts,
        setSearchProducts,
        cart,
        setCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
       
      }}
    >
      {children}
    </Context.Provider>
  );
};

export default Provider;
