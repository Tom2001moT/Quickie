import React, { useEffect, useState } from 'react';
import { DataService } from '../../services/dataService';
import { Product, ProductCategory, ProductStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../hooks/useProducts';
import { Plus, Edit2, Trash, X, Calculator as CalculatorIcon, AlertCircle, Loader2, Link as LinkIcon, Store } from 'lucide-react';
import { Calculator } from '../../components/Calculator';

export const VendorProducts: React.FC = () => {
    const { user } = useAuth();

    // Real-time hook for vendor's products
    const { products } = useProducts('vendor', user?.id || '');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [showCalculator, setShowCalculator] = useState(false);
    const [statusMenuOpen, setStatusMenuOpen] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<Product>>({
        name: '', category: ProductCategory.FISH, price: 0, unit: '', description: '', imageUrl: '', status: ProductStatus.IN_STOCK
    });
    const [imageError, setImageError] = useState(false);
    const [isExtractingImage, setIsExtractingImage] = useState(false);

    useEffect(() => {
        // Close menu when clicking outside
        const handleClickOutside = () => setStatusMenuOpen(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const handleStatusUpdate = async (e: React.MouseEvent, productId: string, newStatus: ProductStatus) => {
        e.stopPropagation(); // Prevent row click or other events
        try {
            await DataService.updateProductStatus(productId, newStatus);
            setStatusMenuOpen(null);
        } catch (error: any) {
            console.error("Error updating status:", error);
            alert("Failed to update status. Please try again.");
        }
    };

    const getStatusColor = (status: ProductStatus) => {
        switch (status) {
            case ProductStatus.IN_STOCK: return 'bg-green-100 text-green-800 border-green-200';
            case ProductStatus.LOW_STOCK: return 'bg-orange-100 text-orange-800 border-orange-200';
            case ProductStatus.OUT_OF_STOCK: return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const StatusDropdown = ({ product }: { product: Product }) => {
        const isOpen = statusMenuOpen === product.id;
        const currentStatus = product.status || (product.isAvailable ? ProductStatus.IN_STOCK : ProductStatus.OUT_OF_STOCK);

        return (
            <div className="relative inline-block text-left" onClick={e => e.stopPropagation()}>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setStatusMenuOpen(isOpen ? null : product.id);
                    }}
                    className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full border ${getStatusColor(currentStatus)} transition-all hover:opacity-80`}
                >
                    {currentStatus === ProductStatus.IN_STOCK ? 'In Stock' :
                        currentStatus === ProductStatus.LOW_STOCK ? 'Low Stock' : 'Out of Stock'}
                    <svg className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {isOpen && (
                    <div className="origin-top-right absolute right-0 mt-2 w-36 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
                        <div className="py-1" role="menu">
                            {Object.values(ProductStatus).map((status) => (
                                <button
                                    key={status}
                                    onClick={(e) => handleStatusUpdate(e, product.id, status)}
                                    className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${status === currentStatus ? 'font-bold text-emerald-600' : 'text-gray-700'}`}
                                >
                                    {status === ProductStatus.IN_STOCK ? 'In Stock' :
                                        status === ProductStatus.LOW_STOCK ? 'Low Stock' : 'Out of Stock'}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const handleOpenModal = (product?: Product) => {
        setImageError(false);
        setIsExtractingImage(false);
        if (product) {
            setEditingProduct(product);
            setFormData(product);
        } else {
            setEditingProduct(null);
            setFormData({
                name: '', category: ProductCategory.FISH, price: 0, unit: '1 kg', description: '', imageUrl: 'https://picsum.photos/400/300', status: ProductStatus.IN_STOCK
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        try {
            const newProduct: Product = {
                id: editingProduct ? editingProduct.id : `prod_${Date.now()}`,
                ...formData as Product,
                // Crucial logic: Tag product with Vendor ID to pass Firestore Rules
                vendorId: user.id,
                shopId: user.id,
                status: formData.status || ProductStatus.IN_STOCK
            };
            await DataService.saveProduct(newProduct);
            setIsModalOpen(false);
        } catch (error: any) {
            console.error("Error saving product:", error);
            alert(`Failed to save product: ${error.message || "Unknown error"}.`);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await DataService.deleteProduct(id);
            } catch (error: any) {
                console.error("Error deleting product:", error);
                alert(`Failed to delete product: ${error.message || "Unknown error"}.`);
            }
        }
    };

    const tryExtractImage = async (url: string) => {
        if (!url || !url.startsWith('http')) return;
        const gDriveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
        if (gDriveMatch && gDriveMatch[1]) {
            const directUrl = `https://drive.google.com/thumbnail?id=${gDriveMatch[1]}&sz=w1000`;
            setFormData(prev => ({ ...prev, imageUrl: directUrl }));
            setImageError(false);
            return;
        }

        setIsExtractingImage(true);
        setImageError(false);
        try {
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
            const response = await fetch(proxyUrl);
            if (!response.ok) throw new Error('Proxy fetch failed');

            const data = await response.json();
            const html = data.contents;
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            const ogImageMeta = doc.querySelector('meta[property="og:image"]');
            const twitterImageMeta = doc.querySelector('meta[name="twitter:image"]');

            const extrudedImageUrl = ogImageMeta?.getAttribute('content') || twitterImageMeta?.getAttribute('content');

            if (extrudedImageUrl) {
                setFormData(prev => ({ ...prev, imageUrl: extrudedImageUrl }));
                setImageError(false);
            } else {
                setImageError(true);
            }
        } catch (error) {
            setImageError(true);
        } finally {
            setIsExtractingImage(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3">
                    <Store className="h-8 w-8 text-emerald-600" />
                    <h1 className="text-3xl font-bold text-gray-900">Manage Inventory</h1>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition"
                >
                    <Plus className="h-5 w-5" />
                    Add Item
                </button>
            </div>

            {products.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm">
                    <Store className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No products yet</h2>
                    <p className="text-gray-500 mb-6">Start adding products to your shop to attract customers.</p>
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition"
                    >
                        Add Your First Product
                    </button>
                </div>
            ) : (
                <>
                    {/* Desktop View */}
                    <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-visible">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.map(product => (
                                    <tr key={product.id}>
                                        <td className="px-6 py-4 whitespace-nowrap border-b border-gray-50">
                                            <div className="flex items-center">
                                                <img className="h-10 w-10 rounded-lg object-cover" src={product.imageUrl} alt="" />
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                                    <div className="text-sm text-gray-500">{product.unit}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap border-b border-gray-50">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-b border-gray-50">
                                            ₹{product.price.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap border-b border-gray-50 relative">
                                            <StatusDropdown product={product} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium border-b border-gray-50">
                                            <button onClick={() => handleOpenModal(product)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                                                <Edit2 className="h-5 w-5" />
                                            </button>
                                            <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-900">
                                                <Trash className="h-5 w-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile View */}
                    <div className="md:hidden space-y-4">
                        {products.map(product => (
                            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex gap-3">
                                        <img className="h-16 w-16 rounded-lg object-cover" src={product.imageUrl} alt="" />
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900">{product.name}</h3>
                                            <p className="text-xs text-gray-500 mb-1">{product.unit}</p>
                                            <span className="px-2 py-0.5 inline-flex text-[10px] font-semibold rounded-full bg-blue-50 text-blue-700 uppercase tracking-wide">
                                                {product.category}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <button onClick={() => handleOpenModal(product)} className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100">
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleDelete(product.id)} className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                                            <Trash className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 relative">
                                    <div>
                                        <p className="text-xs text-gray-400">Price</p>
                                        <p className="text-lg font-bold text-gray-900">₹{product.price.toFixed(2)}</p>
                                    </div>
                                    <StatusDropdown product={product} />
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative">
                        <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
                            <h2 className="text-2xl font-bold text-gray-900">{editingProduct ? 'Edit Product' : 'Add New Item'}</h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                aria-label="Close modal"
                            >
                                <X className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Product Name & Category */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Product Name</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                                        placeholder="e.g. Atlantic Salmon"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                                    <select
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-white"
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value as ProductCategory })}
                                    >
                                        {Object.values(ProductCategory).map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Price & Calculator Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                                <div className="relative">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Price (₹)</label>
                                    <div className="flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                                            <input
                                                required
                                                type="number"
                                                step="0.01"
                                                className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all font-medium"
                                                value={formData.price}
                                                onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowCalculator(!showCalculator)}
                                            className={`p-3 rounded-xl transition-all border shadow-sm ${showCalculator
                                                ? 'bg-emerald-100 border-emerald-200 text-emerald-700 ring-2 ring-emerald-500 ring-offset-2'
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
                                                }`}
                                            title="Open Calculator"
                                            aria-label="Toggle calculator"
                                        >
                                            <CalculatorIcon className="h-5 w-5" />
                                        </button>
                                    </div>

                                    {/* Floating Calculator */}
                                    {showCalculator && (
                                        <div className="absolute top-full left-0 z-[60] mt-2 filter drop-shadow-xl">
                                            <Calculator
                                                initialValue={formData.price || 0}
                                                onClose={() => setShowCalculator(false)}
                                                onApply={(val) => {
                                                    setFormData({ ...formData, price: val });
                                                    setShowCalculator(false);
                                                }}
                                            />
                                            {/* Triangle Pointer */}
                                            <div className="absolute -top-2 left-8 w-4 h-4 bg-white transform rotate-45 border-t border-l border-gray-200 z-[59]"></div>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Unit</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                                        placeholder="e.g. 1 kg, 500g"
                                        value={formData.unit}
                                        onChange={e => setFormData({ ...formData, unit: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea className="w-full border rounded-lg p-2 mt-1" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Image URL</label>
                                <div className="flex gap-2 items-center mt-1">
                                    <input
                                        required
                                        type="text"
                                        className="flex-1 border border-gray-200 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        value={formData.imageUrl}
                                        onChange={e => {
                                            setFormData({ ...formData, imageUrl: e.target.value });
                                            setImageError(false);
                                        }}
                                        placeholder="Enter Image URL or Webpage Link"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => formData.imageUrl && tryExtractImage(formData.imageUrl)}
                                        disabled={!formData.imageUrl || isExtractingImage}
                                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg border border-gray-200 transition-colors disabled:opacity-50 flex items-center gap-1"
                                        title="Try Extracting Image from Webpage Link"
                                    >
                                        {isExtractingImage ? <Loader2 className="h-5 w-5 animate-spin" /> : <LinkIcon className="h-5 w-5" />}
                                        <span className="text-sm font-medium mr-1 sr-only md:not-sr-only">Extract</span>
                                    </button>
                                </div>

                                {formData.imageUrl && (
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-500 mb-1">Preview:</p>
                                        {isExtractingImage ? (
                                            <div className="w-full h-48 flex flex-col items-center justify-center bg-gray-50 text-gray-500 rounded-lg border border-gray-200 animate-pulse">
                                                <Loader2 className="h-8 w-8 mb-2 animate-spin text-emerald-500" />
                                                <span className="text-sm font-medium">Extracting image from link...</span>
                                            </div>
                                        ) : !imageError ? (
                                            <img
                                                src={formData.imageUrl}
                                                alt="Product Preview"
                                                className="w-full h-48 object-cover rounded-lg border border-gray-200"
                                                onError={() => tryExtractImage(formData.imageUrl || '')}
                                            />
                                        ) : (
                                            <div className="w-full h-48 flex items-center justify-center bg-red-50 text-red-500 rounded-lg border border-red-200">
                                                <div className="text-center px-4">
                                                    <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                    <span className="text-sm font-medium block">Invalid Image or Unextractable Link</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Stock Status</label>
                                <select
                                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all bg-white"
                                    value={formData.status || ProductStatus.IN_STOCK}
                                    onChange={e => setFormData({ ...formData, status: e.target.value as ProductStatus })}
                                >
                                    <option value={ProductStatus.IN_STOCK}>In Stock</option>
                                    <option value={ProductStatus.LOW_STOCK}>Low Stock</option>
                                    <option value={ProductStatus.OUT_OF_STOCK}>Out of Stock</option>
                                </select>
                            </div>

                            <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-bold hover:bg-emerald-700 mt-4">Save Product</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
