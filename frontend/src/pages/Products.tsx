import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  Package,
  X,
  Loader2,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';

const Products = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const globalQuery = searchParams.get('q') || '';
  
  const [searchQuery, setSearchQuery] = useState(globalQuery);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const CATEGORIES = ['Electronics', 'Audio', 'Accessories', 'Furniture', 'Appliance'];

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.products.list();
      setProducts(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    setSearchQuery(globalQuery);
  }, [globalQuery]);

  const updateSearch = (val: string) => {
    setSearchQuery(val);
    if (val) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'Electronics',
    price: '',
    stock: ''
  });

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const nameMatch = product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false;
      const skuMatch = product.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false;
      const matchesSearch = nameMatch || skuMatch;
      
      const categoryObj = product.category;
      const categoryName = (categoryObj && typeof categoryObj === 'object') ? categoryObj.name : (categoryObj || 'Uncategorized');
      const matchesCategory = activeCategory === 'All' || categoryName === activeCategory;
      
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory, products]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        sku: formData.sku,
        category: formData.category,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };
      await api.products.create(payload);
      await fetchProducts();
      setIsModalOpen(false);
      setFormData({ name: '', sku: '', category: 'Electronics', price: '', stock: '' });
    } catch (err: any) {
      alert(`Error creating product: ${err.message}`);
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px', color: '#fff' }}>Product Catalog</h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Manage and organize your inventory with ease.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={fetchProducts} style={{ padding: '12px', borderRadius: '14px', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}>
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setIsModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '14px', backgroundColor: '#38bdf8', color: '#0c111d', fontWeight: '700', fontSize: '0.95rem', boxShadow: '0 10px 20px -5px rgba(56, 189, 248, 0.4)' }}>
            <Plus size={20} />
            <span>New Product</span>
          </button>
        </div>
      </div>

      <div className="glass" style={{ padding: '16px', borderRadius: '18px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '8px 16px', width: '320px' }}>
              <Search size={18} color={searchQuery ? "#38bdf8" : "#64748b"} style={{ marginRight: '10px' }} />
              <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => updateSearch(e.target.value)} style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.9rem', width: '100%' }} />
            </div>
            <button onClick={() => setShowFilters(!showFilters)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '12px', backgroundColor: showFilters ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)', border: '1px solid', borderColor: showFilters ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.08)', color: showFilters ? '#38bdf8' : '#94a3b8', fontSize: '0.9rem' }}><Filter size={18} /><span>Filters</span></button>
          </div>
        </div>

        {showFilters && (
          <div className="animate-fade" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            {['All', ...CATEGORIES].map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', backgroundColor: activeCategory === cat ? '#38bdf8' : 'rgba(255,255,255,0.02)', color: activeCategory === cat ? '#0c111d' : '#94a3b8', border: `1px solid ${activeCategory === cat ? '#38bdf8' : 'rgba(255,255,255,0.08)'}` }}>{cat}</button>
            ))}
          </div>
        )}
      </div>

      <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
        {loading ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', color: '#94a3b8' }}>
            <Loader2 size={48} className="animate-spin" color="#38bdf8" />
            <p>Syncing catalog data...</p>
          </div>
        ) : error ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', color: '#f43f5e', padding: '40px', textAlign: 'center' }}>
            <AlertTriangle size={48} />
            <p>{error}</p>
            <button onClick={fetchProducts} style={{ padding: '8px 24px', borderRadius: '10px', backgroundColor: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', fontWeight: '600' }}>Retry Connection</button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <th style={{ textAlign: 'left', padding: '16px 24px', color: '#64748b', fontSize: '0.85rem' }}>Product Name</th>
                  <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem' }}>SKU</th>
                  <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem' }}>Category</th>
                  <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem' }}>Price</th>
                  <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem' }}>Stock</th>
                  <th style={{ textAlign: 'right', padding: '16px 24px', color: '#64748b', fontSize: '0.85rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? filteredProducts.map((p) => (
                  <tr key={p._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                    <td style={{ padding: '16px 24px' }}><div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(56, 189, 248, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package size={22} color="#38bdf8" /></div><span style={{ fontWeight: '600', color: '#fff' }}>{p.name}</span></div></td>
                    <td style={{ padding: '16px', color: '#94a3b8', fontSize: '0.85rem' }}>{p.sku}</td>
                    <td style={{ padding: '16px', color: '#94a3b8' }}>{typeof p.category === 'object' ? p.category.name : p.category}</td>
                    <td style={{ padding: '16px', fontWeight: '700', color: '#fff' }}>${p.price.toFixed(2)}</td>
                    <td style={{ padding: '16px', color: '#94a3b8' }}>{p.stock} units</td>
                    <td style={{ padding: '16px 24px', textAlign: 'right' }}><div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}><button style={{ padding: '8px', color: '#94a3b8' }}><Edit2 size={18} /></button><button style={{ padding: '8px', color: '#f43f5e' }}><Trash2 size={18} /></button></div></td>
                  </tr>
                )) : (
                  <tr><td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No products found in the database.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass animate-fade" style={{ width: '500px', backgroundColor: '#0c111d', borderRadius: '24px', padding: '32px', border: '1px solid rgba(255, 255, 255, 0.1)', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '24px', right: '24px', color: '#64748b' }}><X size={24} /></button>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '8px', color: '#fff' }}>Add New Product</h2>
            <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div><label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Name</label><input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                 <div><label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Price</label><input required type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} /></div>
                 <div><label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Stock</label><input required type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} /></div>
              </div>
              <button type="submit" style={{ marginTop: '12px', padding: '14px', borderRadius: '14px', backgroundColor: '#38bdf8', color: '#0c111d', fontWeight: '700' }}>Create Product</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
