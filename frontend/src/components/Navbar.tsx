import { Search, User, ChevronDown, LogOut } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [localQuery, setLocalQuery] = useState(query);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      navigate(`/products?q=${encodeURIComponent(localQuery)}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header style={{
      height: '70px',
      position: 'fixed',
      top: 0,
      left: '260px',
      right: 0,
      backgroundColor: 'rgba(12, 17, 29, 0.7)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      zIndex: 90
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '10px',
        padding: '8px 16px',
        width: '400px',
        transition: 'all 0.3s ease',
        boxShadow: localQuery ? '0 0 15px rgba(56, 189, 248, 0.05)' : 'none'
      }}>
        <Search size={18} color={localQuery ? "#38bdf8" : "#64748b"} style={{ marginRight: '10px' }} />
        <input 
          type="text" 
          placeholder="Global search (type and press Enter)..." 
          value={localQuery}
          onChange={(e) => setLocalQuery(e.target.value)}
          onKeyDown={handleSearch}
          style={{ background: 'none', border: 'none', color: '#fff', fontSize: '0.9rem', width: '100%' }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '4px 12px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              color: '#fff'
            }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #1e293b, #0f172a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <User size={18} color="#38bdf8" />
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{user?.name || 'Admin'}</span>
            <ChevronDown size={14} color="#64748b" />
          </button>

          {showProfileMenu && (
            <div className="glass animate-fade" style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: '8px',
              width: '200px',
              padding: '8px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}>
              {/* Sign out removed for direct access mode */}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
