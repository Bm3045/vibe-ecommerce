import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import CheckoutModal from './CheckoutModal';
import { FaShoppingCart, FaTrash, FaPlus, FaMinus, FaExclamationTriangle } from 'react-icons/fa';

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, loading, error } = useCart();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [updatingItem, setUpdatingItem] = useState<string | null>(null);

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setUpdatingItem(productId);
    try {
      await updateQuantity(productId, newQuantity);
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    await removeFromCart(productId);
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      await clearCart();
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
        <FaShoppingCart className="text-4xl text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-700 mb-2">Your Cart is Empty</h2>
        <p className="text-gray-500 mb-6">Add some products to get started!</p>
        <div className="w-16 h-1 bg-blue-500 mx-auto"></div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Shopping Cart</h2>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600">
                {cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'}
              </span>
              <button
                onClick={handleClearCart}
                disabled={loading}
                className="text-red-600 hover:text-red-800 text-sm font-medium disabled:opacity-50"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mx-6 mt-4 rounded">
            <div className="flex items-center">
              <FaExclamationTriangle className="text-red-500 mr-3" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
          {cart.items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                <p className="text-green-600 font-semibold">${item.price}</p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center space-x-3 mx-4">
                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                  disabled={item.quantity <= 1 || loading || updatingItem === item.productId}
                  className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaMinus className="text-xs" />
                </button>

                <span className="w-12 text-center font-semibold text-gray-700">
                  {updatingItem === item.productId ? (
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  ) : (
                    item.quantity
                  )}
                </span>

                <button
                  onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                  disabled={loading || updatingItem === item.productId}
                  className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaPlus className="text-xs" />
                </button>
              </div>

              {/* Subtotal and Remove */}
              <div className="flex items-center space-x-4">
                <span className="text-lg font-bold text-gray-800 min-w-20 text-right">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => handleRemoveItem(item.productId)}
                  disabled={loading}
                  className="text-red-500 hover:text-red-700 p-2 disabled:opacity-50 transition-colors"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6">
          <div className="space-y-4">
            {/* Total */}
            <div className="flex justify-between items-center text-lg">
              <span className="font-semibold text-gray-700">Total:</span>
              <span className="text-2xl font-bold text-green-600">
                ${cart.total.toFixed(2)}
              </span>
            </div>

            {/* Checkout Button */}
            <button
              onClick={() => setIsCheckoutOpen(true)}
              disabled={loading}
              className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5"
            >
              Proceed to Checkout
            </button>

            <p className="text-center text-gray-500 text-sm">
              Free shipping on all orders
            </p>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        total={cart.total}
      />
    </>
  );
};

export default Cart;