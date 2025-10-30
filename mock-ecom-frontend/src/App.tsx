import React from 'react';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import ProductGrid from './components/ProductGrid';
import Cart from './components/Cart';
import './App.css';

function App() {
  return (
    <CartProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Products Section */}
            <div className="lg:col-span-2">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
                <p className="text-gray-600">Discover our amazing collection of products</p>
              </div>
              <ProductGrid />
            </div>
            
            {/* Cart Section */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Your Cart</h2>
                <Cart />
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="text-center text-gray-600">
              <p>© 2024 Vibe Commerce. Built for internship screening.</p>
              <p className="text-sm mt-2">Mock E-commerce Cart Application</p>
            </div>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}

export default App;