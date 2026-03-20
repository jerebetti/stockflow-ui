'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Product, Category } from '@/lib/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', price: '', stock: '', low_stock_alert: '5', category_id: '', description: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    const [p, c] = await Promise.all([api.get('/products', { params: { search } }), api.get('/categories')]);
    setProducts(p.data.data);
    setCategories(c.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, [search]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/products', { ...form, price: Number(form.price), stock: Number(form.stock), low_stock_alert: Number(form.low_stock_alert) });
      setShowForm(false);
      setForm({ name: '', sku: '', price: '', stock: '', low_stock_alert: '5', category_id: '', description: '' });
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving product');
    } finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Products</h2>
          <p className="text-gray-400 mt-1">{products.length} products total</p>
        </div>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors">
          + Add Product
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name or SKU..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-4 px-4 py-2.5 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500"
      />

      {showForm && (
        <div className="mb-6 p-6 bg-gray-900 border border-gray-800 rounded-xl">
          <h3 className="text-white font-medium mb-4">New Product</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              { label: 'Name', key: 'name', type: 'text' },
              { label: 'SKU', key: 'sku', type: 'text' },
              { label: 'Price', key: 'price', type: 'number' },
              { label: 'Initial Stock', key: 'stock', type: 'number' },
              { label: 'Low Stock Alert', key: 'low_stock_alert', type: 'number' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-xs text-gray-400 mb-1">{label}</label>
                <input type={type} value={form[key as keyof typeof form]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  required className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500" />
              </div>
            ))}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Category</label>
              <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500">
                <option value="">No category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-span-2 flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm disabled:opacity-50">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-gray-400 animate-pulse">Loading...</div> : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-800">
              <tr className="text-left text-gray-400">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-gray-400 font-mono">{p.sku}</td>
                  <td className="px-4 py-3 text-gray-400">{p.category?.name ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-300">${Number(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-gray-300">{p.stock}</td>
                  <td className="px-4 py-3">
                    {p.is_low_stock
                      ? <span className="px-2 py-0.5 bg-red-900/40 text-red-400 text-xs rounded-full">Low stock</span>
                      : <span className="px-2 py-0.5 bg-green-900/40 text-green-400 text-xs rounded-full">OK</span>}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(p.id)} className="text-gray-600 hover:text-red-400 transition-colors text-xs">Delete</button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No products found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
