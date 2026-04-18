import { useState, useEffect } from 'react';
import { 
  Plus, 
  Tag, 
  MoreVertical, 
  ArrowRight,
  Package,
  Loader2,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const Categories = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', slug: '' });
  const { showToast } = useToast();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await api.categories.list();
      setCategories(response.data);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.categories.create({
        name: formData.name,
        slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-')
      });
      showToast('Category created successfully!', 'success');
      await fetchCategories();
      setIsModalOpen(false);
      setFormData({ name: '', slug: '' });
    } catch (err: any) {
      showToast(err.message || 'Failed to create category', 'error');
    }
  };

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px', color: '#fff' }}>Categories</h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Manage your product hierarchy and organization.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={fetchCategories} style={{ padding: '12px', borderRadius: '14px', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}>
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={() => setIsModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '14px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', fontWeight: '700', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
            <Plus size={20} />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader2 size={48} className="animate-spin" color="#38bdf8" />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {categories.map((cat) => (
            <div key={cat._id} className="glass" style={{ padding: '24px', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '120px', height: '120px', background: `radial-gradient(circle, #38bdf815 0%, transparent 70%)` }}></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', position: 'relative', zIndex: 1 }}>
                <div style={{ width: '52px', height: '52px', borderRadius: '16px', backgroundColor: '#38bdf810', border: '1px solid #38bdf820', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tag size={24} color="#38bdf8" />
                </div>
                <button style={{ color: '#64748b' }}><MoreVertical size={20} /></button>
              </div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff', marginBottom: '4px' }}>{cat.name}</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '20px' }}>/{cat.slug}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', borderRadius: '16px', backgroundColor: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <Package size={16} color="#94a3b8" />
                    <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>{cat.productCount || 0}</span>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Products</span>
                  </div>
                </div>
                <button style={{ marginTop: '20px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: '12px', color: '#fff', fontSize: '0.9rem', fontWeight: '600', backgroundColor: 'rgba(255, 255, 255, 0.03)' }}>
                  View Catalog <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass animate-fade" style={{ width: '450px', backgroundColor: '#0c111d', borderRadius: '24px', padding: '32px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '24px', color: '#fff' }}>Add Category</h2>
            <form onSubmit={handleCreateCategory} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Category Name</label>
                <input required type="text" placeholder="e.g. Home Decor" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>URL Slug (Optional)</label>
                <input type="text" placeholder="e.g. home-decor" value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '14px', borderRadius: '14px', color: '#fff', border: '1px solid rgba(255, 255, 255, 0.1)' }}>Cancel</button>
                <button type="submit" style={{ flex: 1, padding: '14px', borderRadius: '14px', backgroundColor: '#38bdf8', color: '#0c111d', fontWeight: '700' }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
