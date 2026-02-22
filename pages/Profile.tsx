import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Address } from '../types';

import { Save, MapPin } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Address & { name: string }>({
    name: '',
    street: '',
    city: '',
    zip: '',
    phone: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        street: user.address?.street || '',
        city: user.address?.city || '',
        zip: user.address?.zip || '',
        phone: user.address?.phone || '',
        locationUrl: user.address?.locationUrl,
        lat: user.address?.lat,
        lng: user.address?.lng,
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    await updateUser({
      ...user,
      name: formData.name,
      address: {
        street: formData.street,
        city: formData.city,
        zip: formData.zip,
        phone: formData.phone,
        locationUrl: formData.locationUrl,
        lat: formData.lat,
        lng: formData.lng
      }
    });
    setLoading(false);
    alert('Profile updated successfully!');
  };

  if (!user) return <div>Please login</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <div className="flex items-center gap-4 mb-8">
          <img src={user.photoUrl} alt="User" className="w-16 h-16 rounded-full border-2 border-emerald-500 p-1" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">My Profile</h2>
            <p className="text-gray-500">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                required
                type="tel"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-600" />
              Delivery Location
            </h3>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Google Maps Location Link</label>
              <input
                type="url"
                value={formData.locationUrl || ''}
                onChange={e => setFormData({ ...formData, locationUrl: e.target.value })}
                placeholder="Paste any Google Maps link here (e.g., https://maps.app.goo.gl/...)"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-400 mt-2">* Providing an exact location link helps us deliver faster.</p>
              {formData.locationUrl && (
                <a
                  href={formData.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-600 text-sm mt-2 inline-flex items-center gap-1 hover:underline"
                >
                  Test Link <MapPin className="h-4 w-4" />
                </a>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                <input
                  required
                  type="text"
                  value={formData.street}
                  onChange={e => setFormData({ ...formData, street: e.target.value })}
                  placeholder="House No, Street Name, Landmark"
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    required
                    type="text"
                    value={formData.city}
                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code</label>
                  <input
                    required
                    type="text"
                    value={formData.zip}
                    onChange={e => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
            >
              <Save className="h-5 w-5" />
              {loading ? 'Saving...' : 'Save Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};