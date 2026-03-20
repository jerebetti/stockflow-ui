'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Product, StockMovement } from '@/lib/types';

export default function MovementsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [form, setForm] = useState({ type: 'in', quantity: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [currentStock, setCurrentStock] = useState<number | null>(null);

  useEffect(() => {
    api.get('/products').then(r => setProducts(r.data.data));
  }, []);

  async function loadMovements(productId: string) {
    const { data } = await api.get(`/products/${productId}/movements`);
    setMovements(data.data);
    const product = products.find(p => p.id === Number(productId));
    if (product) setCurrentStock(product.stock);
  }

  async function handleProductChange(id: string) {
    setSelectedProduct(id);
    if (id) loadMovements(id);
    else setMovements([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduct) return;
    setSaving(true);
    try {
      const { data } = await api.post(`/products/${selectedProduct}/movements`, {
        type: form.type, quantity: Number(form.quantity), note: form.note,
      });
      setCurrentStock(data.current_stock);
      setForm({ type: 'in', quantity: '', note: '' });
      loadMovements(selectedProduct);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error');
    } finally { setSaving(false); }
  }

  const typeColors = { in: 'text-green-400', out: 'text-red-400', adjust: 'text-yellow-400' };
  const typeLabels = { in: '↑ In', out: '↓ Out', adjust: '↔ Adjust' };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white">Stock Movements</h2>
        <p className="text-gray-400 mt-1">Track inventory changes</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2">
          <select value={selectedProduct} onChange={e => handleProductChange(e.target.value)}
            className="w-full mb-4 px-4 py-2.5 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500">
            <option value="">Select a product...</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
          </select>

          {currentStock !== null && (
            <div className="mb-4 px-4 py-3 bg-gray-900 border border-gray-800 rounded-lg">
              <span className="text-gray-400 text-sm">Current stock: </span>
              <span className="text-white font-bold text-lg">{currentStock}</span>
            </div>
          )}

          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-800">
                <tr className="text-left text-gray-400">
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Before</th>
                  <th className="px-4 py-3">After</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {movements.map(m => (
                  <tr key={m.id} className="hover:bg-gray-800/50">
                    <td className={`px-4 py-3 font-medium ${typeColors[m.type]}`}>{typeLabels[m.type]}</td>
                    <td className="px-4 py-3 text-white">{m.quantity}</td>
                    <td className="px-4 py-3 text-gray-400">{m.stock_before}</td>
                    <td className="px-4 py-3 text-gray-400">{m.stock_after}</td>
                    <td className="px-4 py-3 text-gray-400">{m.note ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(m.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {movements.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    {selectedProduct ? 'No movements yet' : 'Select a product to see movements'}
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 h-fit">
          <h3 className="text-white font-medium mb-4">Register Movement</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500">
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
                <option value="adjust">Adjust</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Quantity</label>
              <input type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Note (optional)</label>
              <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} rows={2}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
                placeholder="e.g. Purchase from supplier" />
            </div>
            <button type="submit" disabled={saving || !selectedProduct}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm disabled:opacity-50 transition-colors">
              {saving ? 'Saving...' : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
