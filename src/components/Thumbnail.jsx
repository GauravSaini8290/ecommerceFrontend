import React, { useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const images = [
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f",
];

const ImageCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Reusable next / previous logic
  const changeImage = (direction) => {
    setCurrentIndex(
      (prevIndex) => (prevIndex + direction + images.length) % images.length,
    );
  };

  // Auto Slide
  useEffect(() => {
    const interval = setInterval(() => {
      changeImage(1);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      {/* Carousel */}
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={images[currentIndex]}
          alt={`Carousel image ${currentIndex + 1}`}
          className="w-full h-96 object-cover transition-opacity duration-500"
        />

        {/* Previous Button */}
        <button
          onClick={() => changeImage(-1)}
          aria-label="Previous image"
          className="absolute left-4 top-1/2 -translate-y-1/2
          bg-white p-3 rounded-full shadow hover:bg-gray-200"
        >
          <FaChevronLeft />
        </button>

        {/* Next Button */}
        <button
          onClick={() => changeImage(1)}
          aria-label="Next image"
          className="absolute right-4 top-1/2 -translate-y-1/2
          bg-white p-3 rounded-full shadow hover:bg-gray-200"
        >
          <FaChevronRight />
        </button>
      </div>

      {/* Indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {images.map((image, index) => (
          <button
            key={image}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to image ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
            className={`w-3 h-3 rounded-full transition-colors duration-300 ${
              currentIndex === index ? "bg-black" : "bg-gray-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default ImageCarousel;
