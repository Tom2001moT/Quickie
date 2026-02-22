import React, { useEffect, useState } from 'react';
import { DataService } from '../../services/dataService';
import { Order, OrderStatus } from '../../types';
import { MapPin, Phone, MessageCircle, X, PackageSearch } from 'lucide-react';
import { ChatInterface } from '../../components/ChatInterface';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../hooks/useOrders';

export const VendorOrders: React.FC = () => {
    const { user } = useAuth();
    const { orders } = useOrders(user?.id, user?.role);

    const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);

    useEffect(() => {
        const handleClickOutside = () => setStatusMenuOpen(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const handleStatusChange = async (e: React.MouseEvent, orderId: string, status: OrderStatus) => {
        e.stopPropagation();
        setStatusMenuOpen(null);

        try {
            await DataService.updateOrderStatus(orderId, status);

            // Auto-send "Delivered" message if needed
            if (status === OrderStatus.DELIVERED) {
                const message = {
                    orderId,
                    senderId: user?.id || 'vendor',
                    senderName: user?.name || 'Shop Vendor',
                    role: 'VENDOR',
                    text: 'Your order has been delivered! Enjoy!',
                    timestamp: Date.now()
                };
                // @ts-ignore
                await DataService.sendMessage(orderId, message);
                await DataService.updateOrderNote(orderId, 'Your order has been delivered! Enjoy!');
            }
        } catch (error) {
            console.error("Failed to update status:", error);
            alert("Failed to update order status. Please check your connection.");
        }
    };

    const handleNoteSave = async (orderId: string, note: string) => {
        try {
            await DataService.updateOrderNote(orderId, note);
        } catch (error) {
            alert("Failed to save note");
        }
    };

    const getStatusColor = (status: OrderStatus) => {
        switch (status) {
            case OrderStatus.PENDING: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case OrderStatus.CONFIRMED: return 'bg-blue-100 text-blue-800 border-blue-200';
            case OrderStatus.PREPARING: return 'bg-orange-100 text-orange-800 border-orange-200';
            case OrderStatus.OUT_FOR_DELIVERY: return 'bg-purple-100 text-purple-800 border-purple-200';
            case OrderStatus.DELIVERED: return 'bg-green-100 text-green-800 border-green-200';
            case OrderStatus.CANCELLED: return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const [activeChatOrder, setActiveChatOrder] = useState<Order | null>(null);

    const StatusDropdown = ({ order }: { order: Order }) => {
        const isOpen = statusMenuOpen === order.id;
        return (
            <div className="relative inline-block text-left" onClick={e => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setStatusMenuOpen(isOpen ? null : order.id);
                    }}
                    className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full border ${getStatusColor(order.status)} transition-all hover:opacity-80`}
                >
                    {order.status.replace(/_/g, ' ')}
                    <svg className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {isOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
                        <div className="py-1" role="menu">
                            {Object.values(OrderStatus).map((status) => (
                                <button
                                    key={status}
                                    onClick={(e) => handleStatusChange(e, order.id, status)}
                                    className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${status === order.status ? 'font-bold text-emerald-600' : 'text-gray-700'}`}
                                >
                                    {status.replace(/_/g, ' ')}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 relative">
            <div className="flex items-center gap-3 mb-8">
                <PackageSearch className="h-8 w-8 text-emerald-600" />
                <h1 className="text-3xl font-bold text-gray-900">Manage Orders</h1>
            </div>

            {/* Chat Modal */}
            {activeChatOrder && user && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up">
                        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-emerald-50">
                            <h3 className="font-bold text-gray-800 flex items-center gap-2">
                                <MessageCircle className="h-5 w-5 text-emerald-600" />
                                Chat with {activeChatOrder.customerName}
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

            {orders.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <PackageSearch className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h2>
                    <p className="text-gray-500">When customers place orders from your shop, they will appear here.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map(order => (
                        <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6">
                                <div className="flex flex-col md:flex-row justify-between mb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg font-bold text-gray-900">{order.customerName}</h3>
                                            <span className="text-sm text-gray-500">#{order.id}</span>
                                            <button
                                                onClick={() => setActiveChatOrder(order)}
                                                className="ml-2 p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
                                                title="Chat with Customer"
                                            >
                                                <MessageCircle className="h-4 w-4" />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-600 text-sm">
                                            <Phone className="h-4 w-4" />
                                            {order.shippingAddress.phone}
                                        </div>
                                    </div>
                                    <div className="mt-4 md:mt-0 flex flex-col items-end gap-2">
                                        <StatusDropdown order={order} />
                                        <div className="text-xs text-gray-400">
                                            Placed: {new Date(order.createdAt).toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Order Items */}
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <h4 className="font-semibold text-gray-700 mb-3 text-sm uppercase">Items</h4>
                                        <ul className="space-y-2">
                                            {order.items.map(item => (
                                                <li key={item.id} className="flex justify-between text-sm">
                                                    <span>{item.quantity}x {item.name} ({item.unit})</span>
                                                    <span className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="border-t border-gray-200 mt-3 pt-3 flex justify-between font-bold">
                                            <span>Total (COD)</span>
                                            <span>₹{order.totalAmount.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Delivery Details */}
                                    <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100">
                                        <h4 className="font-semibold text-emerald-800 mb-3 text-sm uppercase flex items-center gap-2">
                                            <MapPin className="h-4 w-4" /> Delivery Location
                                        </h4>
                                        <p className="text-sm text-gray-800 mb-1 font-medium">{order.shippingAddress.street}</p>
                                        <p className="text-sm text-gray-600">{order.shippingAddress.city} - {order.shippingAddress.zip}</p>

                                        <div className="mt-3 flex gap-2">
                                            {order.shippingAddress.locationUrl ? (
                                                <a
                                                    href={order.shippingAddress.locationUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-block text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-full hover:bg-emerald-700 transition"
                                                >
                                                    Location Link
                                                </a>
                                            ) : null}
                                            {order.shippingAddress.lat ? (
                                                <a
                                                    href={`https://maps.google.com/?q=${order.shippingAddress.lat},${order.shippingAddress.lng}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-block text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-full hover:bg-emerald-700 transition"
                                                >
                                                    Google Maps
                                                </a>
                                            ) : null}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-emerald-100">
                                            <p className="text-xs text-gray-500">Share with Delivery Partner:</p>
                                            <div className="flex gap-2 mt-2">
                                                <button
                                                    onClick={() => {
                                                        const details = `*New Order #${order.id}*\n\n*Customer:* ${order.customerName}\n*Phone:* ${order.shippingAddress.phone}\n\n*Items:*\n${order.items.map(i => `- ${i.quantity}x ${i.name} (${i.unit})`).join('\n')}\n\n*Total (COD):* ₹${order.totalAmount.toFixed(2)}\n\n*Address:*\n${order.shippingAddress.street}\n${order.shippingAddress.city} - ${order.shippingAddress.zip}\n\n*Location:* ${order.shippingAddress.locationUrl || `https://maps.google.com/?q=${order.shippingAddress.lat},${order.shippingAddress.lng}`}`;
                                                        navigator.clipboard.writeText(details);
                                                        alert('Order details copied to clipboard!');
                                                    }}
                                                    className="text-xs bg-white border border-gray-300 px-2 py-1 rounded hover:bg-gray-50"
                                                >
                                                    Copy Details
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        const details = `*New Order #${order.id}*\n\n*Customer:* ${order.customerName}\n*Phone:* ${order.shippingAddress.phone}\n\n*Items:*\n${order.items.map(i => `- ${i.quantity}x ${i.name} (${i.unit})`).join('\n')}\n\n*Total (COD):* ₹${order.totalAmount.toFixed(2)}\n\n*Address:*\n${order.shippingAddress.street}\n${order.shippingAddress.city} - ${order.shippingAddress.zip}\n\n*Location:* ${order.shippingAddress.locationUrl || `https://maps.google.com/?q=${order.shippingAddress.lat},${order.shippingAddress.lng}`}`;
                                                        window.open(`https://wa.me/?text=${encodeURIComponent(details)}`, '_blank');
                                                    }}
                                                    className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                                                >
                                                    Whatsapp
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Vendor Note Section */}
                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <h4 className="font-semibold text-gray-700 mb-2 text-sm flex items-center gap-2">
                                        Message for Customer <span className="text-xs font-normal text-gray-400">(Visible in their order history)</span>
                                    </h4>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="e.g. Order cancelled because item is out of stock / Will be delivered by 5 PM"
                                            className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                            defaultValue={order.adminNote || ''}
                                            onBlur={(e) => handleNoteSave(order.id, e.target.value)}
                                        />
                                        <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800">
                                            Save
                                        </button>
                                    </div>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};
