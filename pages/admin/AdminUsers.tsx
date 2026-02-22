import React, { useEffect, useState } from 'react';
import { DataService } from '../../services/dataService';
import { User, UserRole } from '../../types';
import { Shield, ShieldOff, Users, Store, User as UserIcon } from 'lucide-react';

export const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [admins, setAdmins] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        const [userList, adminList] = await Promise.all([
            DataService.getUsers(),
            DataService.getAdmins()
        ]);
        setUsers(userList);
        setAdmins(adminList);
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleRoleChange = async (user: User, newRole: UserRole | 'CUSTOMER') => {
        const confirmMsg = `Are you sure you want to change ${user.name}'s role to ${newRole}?`;
        if (!confirm(confirmMsg)) return;

        try {
            // Update the user's role in the 'users' collection
            await DataService.updateUserRole(user.id, newRole as UserRole);

            // Handle Admin Whitelist Additions/Removals synchronously
            const currentlyAdmin = admins.includes(user.email);
            if (newRole === UserRole.ADMIN && !currentlyAdmin) {
                await DataService.addAdmin(user.email);
                setAdmins(prev => [...prev, user.email]);
            } else if (newRole !== UserRole.ADMIN && currentlyAdmin) {
                await DataService.removeAdmin(user.email);
                setAdmins(prev => prev.filter(email => email !== user.email));
            }

            // Optimistic Local Update
            setUsers(prev => prev.map(u =>
                u.id === user.id ? { ...u, role: newRole as UserRole } : u
            ));

            alert(`${user.name} is now a ${newRole}.`);

        } catch (error: any) {
            alert(`Failed to update role: ${error.message}`);
            // Revert or log
        }
    };

    const getRoleBadge = (role?: UserRole | string, email?: string) => {
        const effectiveRole = role || (email && admins.includes(email) ? UserRole.ADMIN : 'CUSTOMER');

        switch (effectiveRole) {
            case UserRole.ADMIN:
                return (
                    <span className="px-2.5 py-1 inline-flex items-center gap-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <Shield className="h-3 w-3" /> Admin
                    </span>
                );
            case UserRole.VENDOR:
                return (
                    <span className="px-2.5 py-1 inline-flex items-center gap-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                        <Store className="h-3 w-3" /> Vendor
                    </span>
                );
            default:
                return (
                    <span className="px-2.5 py-1 inline-flex items-center gap-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-200">
                        <UserIcon className="h-3 w-3" /> Customer
                    </span>
                );
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64 text-gray-500 font-medium animate-pulse">Loading users database...</div>;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center gap-3 mb-8">
                <Users className="h-8 w-8 text-emerald-600" />
                <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
            </div>

            {/* Desktop View */}
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contact</th>
                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Change Role</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <img className="h-10 w-10 rounded-full border border-gray-100" src={user.photoUrl} alt="" />
                                        <div className="ml-4">
                                            <div className="text-sm font-bold text-gray-900">{user.name}</div>
                                            <div className="text-xs text-gray-400 font-mono mt-0.5">{user.id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {user.email}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {getRoleBadge(user.role, user.email)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium relative">
                                    <select
                                        className="inline-block text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-700 bg-white shadow-sm cursor-pointer hover:border-gray-300 transition-colors"
                                        value={user.role || (admins.includes(user.email) ? UserRole.ADMIN : 'CUSTOMER')}
                                        onChange={(e) => handleRoleChange(user, e.target.value as UserRole | 'CUSTOMER')}
                                    >
                                        <option value="CUSTOMER">Customer</option>
                                        <option value={UserRole.VENDOR}>Vendor</option>
                                        <option value={UserRole.ADMIN}>Admin</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                    <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="font-medium text-gray-900">No users found.</p>
                                    <p className="text-sm">Users will appear here after they login for the first time.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Mobile View */}
            <div className="md:hidden grid grid-cols-1 gap-4">
                {users.map(user => (
                    <div key={user.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="flex items-center space-x-4 mb-4">
                            <img className="h-12 w-12 rounded-full border border-gray-100" src={user.photoUrl} alt="" />
                            <div className="overflow-hidden">
                                <div className="text-base font-bold text-gray-900 truncate">{user.name}</div>
                                <div className="text-sm text-gray-500 truncate">{user.email}</div>
                            </div>
                        </div>
                        <div className="flex justify-between items-center border-t border-gray-100 pt-4">
                            <div>
                                {getRoleBadge(user.role, user.email)}
                            </div>
                            <div>
                                <select
                                    className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:ring-2 focus:ring-emerald-500 outline-none text-gray-700 bg-white cursor-pointer"
                                    value={user.role || (admins.includes(user.email) ? UserRole.ADMIN : 'CUSTOMER')}
                                    onChange={(e) => handleRoleChange(user, e.target.value as UserRole | 'CUSTOMER')}
                                >
                                    <option value="CUSTOMER">Customer</option>
                                    <option value={UserRole.VENDOR}>Vendor</option>
                                    <option value={UserRole.ADMIN}>Admin</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}
                {users.length === 0 && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
                        No users found. Users will appear here after they login.
                    </div>
                )}
            </div>
        </div>
    );
};
