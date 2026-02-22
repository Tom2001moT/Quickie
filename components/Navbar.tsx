import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Menu, X, User as UserIcon, LogOut, Fish, LayoutDashboard } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, isAdmin, isVendor } = useAuth();
  const { itemCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // If on login page, show minimal header
  if (location.pathname === '/login') return null;

  const handleCloseMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="Fresh to Cook" className="h-16 w-auto object-contain" />
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {isAdmin ? (
              // Admin Links
              <>
                <Link to="/admin" className="text-gray-600 hover:text-emerald-600 font-medium">Dashboard</Link>
                <Link to="/admin/products" className="text-gray-600 hover:text-emerald-600 font-medium">Products</Link>
                <Link to="/admin/orders" className="text-gray-600 hover:text-emerald-600 font-medium">Orders</Link>
              </>
            ) : isVendor ? (
              // Vendor Links
              <>
                <Link to="/vendor" className="text-gray-600 hover:text-emerald-600 font-medium">My Shop</Link>
                <Link to="/vendor/products" className="text-gray-600 hover:text-emerald-600 font-medium">Products</Link>
                <Link to="/vendor/orders" className="text-gray-600 hover:text-emerald-600 font-medium">Orders</Link>
              </>
            ) : (
              // Customer Links
              <>
                <Link to="/" className="text-gray-600 hover:text-emerald-600 font-medium">Home</Link>
                <Link to="/orders" className="text-gray-600 hover:text-emerald-600 font-medium">My Orders</Link>
              </>
            )}

            {/* User Actions */}
            <div className="flex items-center gap-4 border-l pl-6 border-gray-200">
              {!isAdmin && !isVendor && (
                <Link to="/cart" className="relative group">
                  <div className="p-2 rounded-full hover:bg-gray-100 transition">
                    <ShoppingCart className="h-6 w-6 text-gray-700 group-hover:text-emerald-600" />
                    {itemCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                        {itemCount}
                      </span>
                    )}
                  </div>
                </Link>
              )}

              {user ? (
                <div className="relative group">
                  <Link to="/profile" className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-emerald-600">
                    <img
                      src={user.photoUrl || "https://picsum.photos/40"}
                      alt="Profile"
                      className="h-8 w-8 rounded-full border border-gray-300"
                    />
                    <span>{user.name}</span>
                  </Link>
                  <button onClick={logout} className="ml-4 text-gray-400 hover:text-red-500">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="bg-emerald-600 text-white px-5 py-2 rounded-full font-medium hover:bg-emerald-700 transition">
                  Login
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-4">
            {!isAdmin && !isVendor && user && (
              <Link to="/cart" className="relative">
                <ShoppingCart className="h-6 w-6 text-gray-700" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              {isMobileMenuOpen ? <X className="h-6 w-6 text-gray-700" /> : <Menu className="h-6 w-6 text-gray-700" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
          <div className="px-4 pt-2 pb-4 space-y-1">
            {user && (
              <div className="flex items-center gap-3 px-3 py-3 border-b mb-2">
                <img src={user.photoUrl} className="h-10 w-10 rounded-full" />
                <div>
                  <p className="font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>
            )}

            {isAdmin ? (
              <>
                <Link to="/admin" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Dashboard</Link>
                <Link to="/admin/products" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Products</Link>
                <Link to="/admin/orders" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Orders</Link>
              </>
            ) : isVendor ? (
              <>
                <Link to="/vendor" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">My Shop</Link>
                <Link to="/vendor/products" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Products</Link>
                <Link to="/vendor/orders" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Orders</Link>
                <Link to="/profile" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">My Profile</Link>
              </>
            ) : (
              <>
                <Link to="/" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Home</Link>
                <Link to="/orders" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">My Orders</Link>
                <Link to="/profile" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">My Profile</Link>
              </>
            )}

            {user ? (
              <button onClick={() => { logout(); handleCloseMenu(); }} className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50">
                Log Out
              </button>
            ) : (
              <Link to="/login" onClick={handleCloseMenu} className="block px-3 py-2 rounded-md text-base font-medium text-emerald-600 hover:bg-emerald-50">Login</Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};