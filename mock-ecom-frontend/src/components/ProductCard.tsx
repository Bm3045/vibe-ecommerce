import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { FaShoppingCart, FaStar, FaTag } from 'react-icons/fa';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, loading } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    if (isAdding) return;
    
    setIsAdding(true);
    try {
      await addToCart(product, 1);
    } catch (error) {
      // Error is handled in context
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100">
      <div className="h-48 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center relative">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-center text-gray-400">
            <FaTag className="text-4xl mx-auto mb-2" />
            <p className="text-sm">Product Image</p>
          </div>
        )}
        
        {!product.inStock && (
          <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
            Out of Stock
          </div>
        )}
        
        <div className="absolute top-3 left-3 bg-blue-500 text-white px-2 py-1 rounded-md text-xs font-semibold">
          {product.category}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
          {product.name}
        </h3>
        
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <FaStar 
                key={star}
                className={`text-sm ${
                  star <= 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                }`}
              />
            ))}
            <span className="text-xs text-gray-500 ml-1">(4.0)</span>
          </div>
          
          <span className="text-2xl font-bold text-green-600">
            ${product.price}
          </span>
        </div>
        
        <button
          onClick={handleAddToCart}
          disabled={loading || isAdding || !product.inStock}
          className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
            !product.inStock
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : loading || isAdding
              ? 'bg-blue-400 text-white cursor-wait'
              : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          <FaShoppingCart className="text-sm" />
          <span>
            {!product.inStock
              ? 'Out of Stock'
              : loading || isAdding
              ? 'Adding...'
              : 'Add to Cart'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;