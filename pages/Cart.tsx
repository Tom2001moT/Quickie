import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { DataService } from '../services/dataService';
import { OrderStatus } from '../types';

export const Cart: React.FC = () => {
  const { items, updateQuantity, removeFromCart, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!user.address || !user.address.street) {
      alert("Please update your delivery address in your profile before checking out.");
      navigate('/profile');
      return;
    }

    setIsProcessing(true);
    const orderId = 'ORD-' + Date.now().toString().slice(-6);

    await DataService.createOrder({
      id: orderId,
      userId: user.id,
      vendorId: items.length > 0 ? items[0].vendorId : undefined,
      customerId: user.id,
      customerName: user.name,
      items: items,
      totalAmount: total,
      status: OrderStatus.PENDING,
      shippingAddress: user.address,
      createdAt: Date.now()
    });

    clearCart();
    setIsProcessing(false);
    navigate('/orders');
    alert('Order placed successfully!');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
        <button onClick={() => navigate('/')} className="bg-emerald-600 text-white px-6 py-2 rounded-full hover:bg-emerald-700">
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Items List */}
        <div className="flex-1 space-y-4">
          {items.map(item => (
            <div key={item.id} className="flex gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <img src={item.imageUrl} alt={item.name} className="w-20 h-20 object-cover rounded-lg bg-gray-100" />

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500">{item.unit}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-600">₹{(item.price * item.quantity).toFixed(2)}</span>

                  <div className="flex items-center gap-3">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-md hover:bg-gray-100">
                      <Minus className="h-4 w-4 text-gray-600" />
                    </button>
                    <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-md hover:bg-gray-100">
                      <Plus className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>

              <button onClick={() => removeFromCart(item.id)} className="text-gray-300 hover:text-red-500 self-start">
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Checkout Summary */}
        <div className="lg:w-80 h-fit bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-lg mb-4">Order Summary</h3>
          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Delivery Fee</span>
              <span>₹0.00</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-gray-900 text-base">
              <span>Total (COD)</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={isProcessing}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : 'Place Order'}
            {!isProcessing && <ArrowRight className="h-4 w-4" />}
          </button>

          <p className="text-xs text-center text-gray-400 mt-4">Cash on Delivery only</p>
        </div>
      </div>
    </div>
  );
};