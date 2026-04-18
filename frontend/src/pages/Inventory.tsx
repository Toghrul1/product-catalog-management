import { 
  Package, 
  AlertTriangle, 
  ArrowUp, 
  ArrowDown, 
  History,
  TrendingUp
} from 'lucide-react';

const STOCK_ALERTS = [
  { id: 1, item: 'Sony WH-1000XM5', level: 8, threshold: 10, type: 'warning' },
  { id: 2, item: 'Herman Miller Aeron', level: 5, threshold: 10, type: 'warning' },
  { id: 3, item: 'Logitech MX Master 3S', level: 0, threshold: 5, type: 'critical' },
];

const MOVEMENTS = [
  { id: 1, item: 'MacBook Pro M3', type: 'in', quantity: 5, date: '2h ago', user: 'Admin' },
  { id: 2, item: 'iPhone 15 Pro', type: 'out', quantity: 2, date: '4h ago', user: 'POS-01' },
  { id: 3, item: 'Dell UltraSharp 32', type: 'in', quantity: 10, date: '1d ago', user: 'Admin' },
  { id: 4, item: 'iPad Pro', type: 'out', quantity: 1, date: '2d ago', user: 'POS-02' },
];

const Inventory = () => {
  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px', color: '#fff' }}>Inventory Control</h1>
        <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Monitor stock levels and track warehouse movements.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Left Col: Alerts & Movements */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Stock Alerts Section */}
          <div className="glass" style={{ padding: '24px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <AlertTriangle color="#f59e0b" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#fff' }}>Critical Stock Alerts</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {STOCK_ALERTS.map(alert => (
                <div key={alert.id} style={{
                  display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '16px',
                  backgroundColor: alert.type === 'critical' ? 'rgba(244, 63, 94, 0.05)' : 'rgba(245, 158, 11, 0.05)',
                  border: `1px solid ${alert.type === 'critical' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)'}`
                }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: alert.type === 'critical' ? '#f43f5e' : '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package color="#0c111d" size={20} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '600' }}>{alert.item}</h4>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Current Level: <b>{alert.level}</b> / Threshold: {alert.threshold}</span>
                  </div>
                  <button style={{ padding: '8px 16px', borderRadius: '10px', backgroundColor: '#fff', color: '#0c111d', fontSize: '0.8rem', fontWeight: '700' }}>Restock</button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Movements Section */}
          <div className="glass" style={{ padding: '24px', borderRadius: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <History color="#38bdf8" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: '#fff' }}>Stock Movement Logs</h3>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#64748b', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px' }}>Product</th>
                  <th style={{ padding: '12px' }}>Type</th>
                  <th style={{ padding: '12px' }}>Qty</th>
                  <th style={{ padding: '12px' }}>Timestamp</th>
                  <th style={{ padding: '12px' }}>User</th>
                </tr>
              </thead>
              <tbody>
                {MOVEMENTS.map(m => (
                  <tr key={m.id} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <td style={{ padding: '12px', color: '#fff', fontWeight: '500' }}>{m.item}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ 
                        display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: '700',
                        color: m.type === 'in' ? '#22c55e' : '#f43f5e'
                      }}>
                        {m.type === 'in' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                        {m.type.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{m.quantity}</td>
                    <td style={{ padding: '12px', color: '#64748b', fontSize: '0.85rem' }}>{m.date}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{m.user}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass" style={{ padding: '24px', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.1), rgba(129, 140, 248, 0.1))' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <TrendingUp color="#38bdf8" size={20} />
            </div>
            <h4 style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '4px' }}>Asset Value</h4>
            <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#fff' }}>$542,800</h2>
            <p style={{ color: '#22c55e', fontSize: '0.8rem', marginTop: '8px' }}>+4.2% from last month</p>
          </div>

          <div className="glass" style={{ padding: '24px', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#fff', marginBottom: '16px' }}>Warehouse Health</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: '#94a3b8' }}>Stock Turnover</span>
                <span style={{ color: '#fff' }}>8.4x</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: '#94a3b8' }}>Out of Stock</span>
                <span style={{ color: '#f43f5e' }}>3 items</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
