import React from 'react';
import { Product, ProductStatus } from '../types';
import { useCart } from '../context/CartContext';
import { Plus } from 'lucide-react';

interface Props {
  product: Product;
}

export const ProductCard: React.FC<Props> = ({ product }) => {
  const { addToCart } = useCart();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
      <div className="relative h-48 bg-gray-200">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {product.status === ProductStatus.OUT_OF_STOCK && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">Out of Stock</span>
          </div>
        )}
        {product.status === ProductStatus.LOW_STOCK && (
          <div className="absolute top-2 right-2">
            <span className="bg-amber-500 text-white px-2 py-0.5 rounded-full text-xs font-bold animate-pulse">Low Stock</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">{product.category}</span>
            <h3 className="text-lg font-semibold text-gray-900 leading-tight mt-1">{product.name}</h3>
          </div>
        </div>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">{product.description}</p>

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-lg font-bold text-gray-900">₹{product.price.toFixed(2)}</span>
            <span className="text-sm text-gray-400 ml-1">/ {product.unit}</span>
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={product.status === ProductStatus.OUT_OF_STOCK}
            className={`p-2 rounded-lg transition-colors ${product.status !== ProductStatus.OUT_OF_STOCK
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};