import { 
  Plus, 
  Edit2, 
  Trash2, 
  Eye
} from 'lucide-react';

const products = [
  { id: 1, name: 'MacBook Pro M3', category: 'Electronics', price: '$2,499', stock: 12, status: 'In Stock' },
  { id: 2, name: 'Sony WH-1000XM5', category: 'Audio', price: '$399', stock: 45, status: 'In Stock' },
  { id: 3, name: 'Herman Miller Aeron', category: 'Furniture', price: '$1,200', stock: 5, status: 'Low Stock' },
  { id: 4, name: 'Logitech MX Master 3S', category: 'Accessories', price: '$99', stock: 0, status: 'Out of Stock' },
  { id: 5, name: 'iPad Pro 12.9', category: 'Electronics', price: '$1,099', stock: 24, status: 'In Stock' },
];

const ProductList: React.FC = () => {
  return (
    <div style={{
      backgroundColor: 'rgba(23, 32, 53, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '24px',
      padding: '24px',
      marginTop: '32px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#fff' }}>Recent Products</h3>
        <button style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          borderRadius: '10px',
          backgroundColor: 'rgba(56, 189, 248, 0.1)',
          color: '#38bdf8',
          fontSize: '0.9rem',
          fontWeight: '600',
          border: '1px solid rgba(56, 189, 248, 0.2)'
        }}>
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Product Name</th>
              <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Category</th>
              <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Price</th>
              <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Stock</th>
              <th style={{ textAlign: 'left', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Status</th>
              <th style={{ textAlign: 'right', padding: '16px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                <td style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}></div>
                    <span style={{ fontWeight: '500', color: '#fff' }}>{product.name}</span>
                  </div>
                </td>
                <td style={{ padding: '16px', color: '#94a3b8' }}>{product.category}</td>
                <td style={{ padding: '16px', fontWeight: '600', color: '#fff' }}>{product.price}</td>
                <td style={{ padding: '16px', color: '#94a3b8' }}>{product.stock} units</td>
                <td style={{ padding: '16px' }}>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    backgroundColor: product.status === 'In Stock' ? 'rgba(34, 197, 94, 0.1)' : product.status === 'Low Stock' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(244, 63, 94, 0.1)',
                    color: product.status === 'In Stock' ? '#22c55e' : product.status === 'Low Stock' ? '#f59e0b' : '#f43f5e'
                  }}>
                    {product.status}
                  </span>
                </td>
                <td style={{ padding: '16px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button style={{ padding: '6px', borderRadius: '8px', color: '#94a3b8' }}><Eye size={18} /></button>
                    <button style={{ padding: '6px', borderRadius: '8px', color: '#94a3b8' }}><Edit2 size={18} /></button>
                    <button style={{ padding: '6px', borderRadius: '8px', color: '#f43f5e' }}><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductList;
