import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DataService } from '../services/dataService';
import { Order, OrderStatus } from '../types';
import { Package, Clock, CheckCircle2, Truck, XCircle, ChevronRight, MessageCircle, X } from 'lucide-react';
import { ChatInterface } from '../components/ChatInterface';

const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const styles = {
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800',
    [OrderStatus.PREPARING]: 'bg-orange-100 text-orange-800',
    [OrderStatus.OUT_FOR_DELIVERY]: 'bg-purple-100 text-purple-800',
    [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
  };

  const icons = {
    [OrderStatus.PENDING]: Clock,
    [OrderStatus.CONFIRMED]: CheckCircle2,
    [OrderStatus.PREPARING]: Package,
    [OrderStatus.OUT_FOR_DELIVERY]: Truck,
    [OrderStatus.DELIVERED]: CheckCircle2,
    [OrderStatus.CANCELLED]: XCircle,
  };

  const Icon = icons[status];

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${styles[status]}`}>
      <Icon className="h-3.5 w-3.5" />
      {status.replace(/_/g, ' ')}
    </div>
  );
};

export const OrderHistory: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user) {
      DataService.getOrdersByUser(user.id).then(setOrders);
    }
  }, [user]);

  // Polling for updates (Simulated real-time)
  useEffect(() => {
    const interval = setInterval(() => {
      if (user) DataService.getOrdersByUser(user.id).then(setOrders);
    }, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const [activeChatOrder, setActiveChatOrder] = useState<Order | null>(null);

  // Auto-close chat if order status changes to completed/cancelled
  useEffect(() => {
    if (activeChatOrder) {
      const updatedOrder = orders.find(o => o.id === activeChatOrder.id);
      if (updatedOrder && (updatedOrder.status === OrderStatus.DELIVERED || updatedOrder.status === OrderStatus.CANCELLED)) {
        setActiveChatOrder(null);
        alert(`Chat closed: Order #${updatedOrder.id} is ${updatedOrder.status.replace(/_/g, ' ')}`);
      }
    }
  }, [orders]);

  if (!user) return <div>Please login</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 relative">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {/* Chat Modal */}
      {activeChatOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up">
            <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-emerald-50">
              <h3 className="font-bold text-gray-800 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-emerald-600" />
                Chat with Store
                <span className="text-xs font-normal text-gray-500 ml-2">#{activeChatOrder.id}</span>
              </h3>
              <button onClick={() => setActiveChatOrder(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ChatInterface
              orderId={activeChatOrder.id}
              currentUser={user}
              readOnly={activeChatOrder.status === OrderStatus.DELIVERED || activeChatOrder.status === OrderStatus.CANCELLED}
              className="border-0 h-[500px]"
            />
          </div>
        </div>
      )}

      <div className="space-y-6">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-50 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500 font-medium">ORDER ID</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-gray-900">{order.id}</p>
                  {order.adminNote && (
                    <span className="text-[10px] bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium border border-yellow-200">
                      Note Added
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setActiveChatOrder(order)}
                  className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full transition-colors border border-emerald-100"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat
                </button>
                <div>
                  <p className="text-xs text-gray-500 font-medium">DATE</p>
                  <p className="text-sm text-gray-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
            </div>

            {order.adminNote && (
              <div className="bg-yellow-50 px-4 py-3 border-b border-yellow-100 flex items-start gap-2">
                <div className="min-w-[4px] h-4 bg-yellow-400 rounded-full mt-1"></div>
                <div>
                  <p className="text-xs font-bold text-yellow-800 uppercase tracking-wide mb-0.5">Message from Store</p>
                  <p className="text-sm text-yellow-900">{order.adminNote}</p>
                </div>
              </div>
            )}

            <div className="p-4">
              {order.items.map(item => (
                <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-4">
                    <span className="bg-gray-100 text-gray-600 w-8 h-8 flex items-center justify-center rounded text-sm font-medium">x{item.quantity}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.unit}</p>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <div className="text-xs text-gray-500">
                Delivery to: <span className="font-medium text-gray-700">{order.shippingAddress.street}, {order.shippingAddress.city}</span>
              </div>
              <div className="text-lg font-bold text-gray-900">
                Total: ₹{order.totalAmount.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-center py-12 text-gray-500">No orders found.</div>
        )}
      </div>
    </div>
  );
};