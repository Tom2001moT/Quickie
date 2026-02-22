import React, { useEffect, useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { DataService } from '../services/dataService';
import { Product, ProductCategory } from '../types';
import { Filter, Search, ArrowUpDown, IndianRupee } from 'lucide-react';

enum SortOption {
  PRICE_LOW_HIGH = 'PRICE_LOW_HIGH',
  PRICE_HIGH_LOW = 'PRICE_HIGH_LOW',
  NAME_ASC = 'NAME_ASC',
  NAME_DESC = 'NAME_DESC',
}

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>(SortOption.NAME_ASC);
  const [priceRange, setPriceRange] = useState<{ min: string, max: string }>({ min: '', max: '' });

  useEffect(() => {
    DataService.getProducts().then(setProducts);
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());

    const minPrice = priceRange.min ? parseFloat(priceRange.min) : 0;
    const maxPrice = priceRange.max ? parseFloat(priceRange.max) : Infinity;
    const matchesPrice = p.price >= minPrice && p.price <= maxPrice;

    return matchesCategory && matchesSearch && matchesPrice;
  }).sort((a, b) => {
    switch (sortBy) {
      case SortOption.PRICE_LOW_HIGH:
        return a.price - b.price;
      case SortOption.PRICE_HIGH_LOW:
        return b.price - a.price;
      case SortOption.NAME_DESC:
        return b.name.localeCompare(a.name);
      case SortOption.NAME_ASC:
      default:
        return a.name.localeCompare(b.name);
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-emerald-900 rounded-3xl p-8 md:p-12 mb-10 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 bg-gradient-to-l from-black to-transparent"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Taste the Freshness</h1>
          <p className="text-emerald-100 text-lg mb-8">Premium Fish and Antibiotic-Free Chicken delivered to your doorstep within 90 minutes.</p>
          <button onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })} className="bg-amber-500 text-white px-8 py-3 rounded-full font-bold hover:bg-amber-600 transition shadow-lg">
            Order Now
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div id="shop" className="flex flex-col space-y-4 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-2 md:pb-0">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${selectedCategory === 'ALL' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-900'}`}
            >
              All Items
            </button>
            {Object.values(ProductCategory).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${selectedCategory === cat ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-600'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for salmon, wings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            />
          </div>
        </div>

        {/* Extended Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <ArrowUpDown className="h-4 w-4 text-gray-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white min-w-[150px]"
            >
              <option value={SortOption.NAME_ASC}>Name (A-Z)</option>
              <option value={SortOption.NAME_DESC}>Name (Z-A)</option>
              <option value={SortOption.PRICE_LOW_HIGH}>Price (Low to High)</option>
              <option value={SortOption.PRICE_HIGH_LOW}>Price (High to Low)</option>
            </select>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <IndianRupee className="h-4 w-4 text-gray-500" />
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={priceRange.min}
                onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                className="w-20 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={priceRange.max}
                onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                className="w-20 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
        {filteredProducts.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-400">
            <Filter className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-lg font-medium text-gray-900">No fresh items found</p>
            <p className="text-sm">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        )}
      </div>
    </div>
  );
};