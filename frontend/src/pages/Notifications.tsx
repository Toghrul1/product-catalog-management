import { 
  Package, 
  ShieldAlert, 
  CheckCircle2,
  UserPlus,
  Clock,
  MoreHorizontal
} from 'lucide-react';

const NOTIFICATIONS = [
  { id: 1, type: 'inventory', title: 'Low Stock Alert', message: 'MacBook Pro M3 is below threshold (8 units left).', time: '5m ago', icon: Package, color: '#f59e0b' },
  { id: 2, type: 'security', title: 'New Login Detected', message: 'A new administrative login from Chrome on macOS.', time: '45m ago', icon: ShieldAlert, color: '#f43f5e' },
  { id: 3, type: 'system', title: 'System Optimized', message: 'Database indexing completed successfully.', time: '2h ago', icon: CheckCircle2, color: '#10b981' },
  { id: 4, type: 'user', title: 'New Sales Account', message: 'User "John Doe" has been added as a Sales Representative.', time: '1d ago', icon: UserPlus, color: '#38bdf8' },
];

const Notifications = () => {
  return (
    <div className="animate-fade" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px', color: '#fff' }}>Notifications</h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Stay updated with real-time system and inventory events.</p>
        </div>
        <button style={{ color: '#38bdf8', fontSize: '0.9rem', fontWeight: '600' }}>Mark all as read</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {NOTIFICATIONS.map(note => {
          const Icon = note.icon;
          return (
            <div key={note.id} className="glass" style={{
              display: 'flex', gap: '20px', padding: '20px', borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '14px', backgroundColor: `${note.color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <Icon color={note.color} size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <h4 style={{ color: '#fff', fontSize: '1rem', fontWeight: '600' }}>{note.title}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#64748b', fontSize: '0.8rem' }}>
                    <Clock size={12} />
                    {note.time}
                  </div>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5' }}>{note.message}</p>
              </div>
              <button style={{ alignSelf: 'center', color: '#64748b' }}><MoreHorizontal size={20} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Notifications;
