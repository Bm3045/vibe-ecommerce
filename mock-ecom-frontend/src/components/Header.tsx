import React from 'react';
import { useCart } from '../context/CartContext';
import { FaShoppingCart, FaStore } from 'react-icons/fa';

const Header: React.FC = () => {
  const { cart } = useCart();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <FaStore className="text-2xl text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Vibe Commerce</h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3 bg-gray-50 px-4 py-2 rounded-lg border">
              <FaShoppingCart className="text-gray-600" />
              <span className="text-gray-700 font-medium">Cart</span>
              {cart.itemCount > 0 && (
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold">
                  {cart.itemCount}
                </span>
              )}
            </div>
            
            {cart.total > 0 && (
              <div className="hidden md:block">
                <span className="text-green-600 font-semibold text-lg">
                  ${cart.total.toFixed(2)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;