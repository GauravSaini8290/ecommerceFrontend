import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import ProductCard from "./ProductCard";
import Thumbnail from "./Thumbnail.jsx";
import { Context } from "../context/Context.jsx";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const Home = () => {
  const [product, setProduct] = useState([]);
  const { searchProducts } = useContext(Context);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(
          `${BACKEND_URL}/product/getAllProducts`,
          { withCredentials: true },
        );

        setProduct(data.products);
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchProducts();
  }, []);

  const displayProducts = searchProducts?.data?.products ?? product;

  return (
    <>
      <section>
        <Thumbnail />
      </section>
      {displayProducts.length === 0 ? (
        <p className="text-4xl font-bold">No products found</p>
      ) : (
        <section className="grid grid-cols-1 mx-auto gap-6 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {displayProducts.map((p) => (
            <ProductCard key={p?._id} data={p} />
          ))}
        </section>
      )}
    </>
  );
};

export default Home;
