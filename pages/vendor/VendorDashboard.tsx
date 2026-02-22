import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../hooks/useOrders';
import { useProducts } from '../../hooks/useProducts';
import { OrderStatus } from '../../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Store, ShoppingBag, TrendingUp, PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';

export const VendorDashboard: React.FC = () => {
    const { user } = useAuth();

    // Real-time hooks using the Vendor UID
    const { orders } = useOrders(user?.id, user?.role);
    const { products } = useProducts('vendor', user?.id || '');

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === OrderStatus.PENDING).length;
    const activeProducts = products.filter(p => p.status !== 'OUT_OF_STOCK').length;

    // Calculate weekly sales from local state
    const getLast7Days = () => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const today = new Date();
        const last7Days = [];

        for (let i = 6; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            last7Days.push({
                name: days[d.getDay()],
                date: d.toISOString().split('T')[0], // YYYY-MM-DD
                sales: 0
            });
        }
        return last7Days;
    };

    const [salesData, setSalesData] = useState(getLast7Days());

    useEffect(() => {
        if (orders.length > 0) {
            const updatedData = getLast7Days();
            orders.forEach(order => {
                // Assuming createdAt is a timestamp (number)
                const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
                const dayData = updatedData.find(d => d.date === orderDate);
                if (dayData) {
                    dayData.sales += order.totalAmount;
                }
            });
            setSalesData(updatedData);
        }
    }, [orders]);

    const StatCard = ({ title, value, icon: Icon, color }: any) => (
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>
            <div className={`p - 3 rounded - lg ${color} `}>
                <Icon className="h-6 w-6 text-white" />
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center gap-3 mb-8">
                <Store className="h-8 w-8 text-emerald-600" />
                <h1 className="text-3xl font-bold text-gray-900">My Shop Dashboard</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard title="Total Revenue" value={`₹${totalRevenue.toFixed(0)} `} icon={TrendingUp} color="bg-emerald-500" />
                <StatCard title="Total Orders" value={totalOrders} icon={ShoppingBag} color="bg-blue-500" />
                <StatCard title="Pending Orders" value={pendingOrders} icon={PackageSearch} color="bg-amber-500" />
                <StatCard title="Active Products" value={activeProducts} icon={Store} color="bg-purple-500" />
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-8">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Weekly Sales</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salesData}>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} />
                            <Tooltip
                                cursor={{ fill: '#f3f4f6' }}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: any) => [`₹${value} `, 'Sales']}
                            />
                            <Bar dataKey="sales" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Quick Navigation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/vendor/products" className="block p-6 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition group">
                    <Store className="h-8 w-8 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-bold text-gray-900">Manage Inventory</h4>
                    <p className="text-sm text-gray-500">Add, edit, or restock your shop's products</p>
                </Link>
                <Link to="/vendor/orders" className="block p-6 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition group">
                    <PackageSearch className="h-8 w-8 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                    <h4 className="font-bold text-gray-900">Manage Orders</h4>
                    <p className="text-sm text-gray-500">View and accept incoming customer orders</p>
                </Link>
            </div>
        </div>
    );
};
