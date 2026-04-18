import { 
  LayoutDashboard, 
  Package, 
  Tag, 
  Users, 
  Settings, 
  LogOut,
  ShoppingBag,
  Bell,
  ChevronRight
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const SidebarItem = ({ icon: Icon, label, to }: { icon: any, label: string, to: string }) => (
  <NavLink 
    to={to}
    style={({ isActive }) => ({
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      gap: '12px',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textDecoration: 'none',
      backgroundColor: isActive ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
      color: isActive ? '#38bdf8' : '#94a3b8',
      border: isActive ? '1px solid rgba(56, 189, 248, 0.2)' : '1px solid transparent'
    })}
  >
    {({ isActive }) => (
      <>
        <Icon size={20} />
        <span style={{ fontWeight: isActive ? '600' : '400', flex: 1 }}>{label}</span>
        {isActive && <ChevronRight size={16} />}
      </>
    )}
  </NavLink>
);

const Sidebar = () => {
  return (
    <aside style={{
      width: '260px',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      backgroundColor: '#0c111d',
      borderRight: '1px solid rgba(255, 255, 255, 0.05)',
      padding: '24px 16px',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '0 12px 32px',
        marginBottom: '12px',
        textDecoration: 'none'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <ShoppingBag size={24} color="#0c111d" />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: '700', letterSpacing: '-0.02em', color: '#fff' }}>SyntecxHub</h2>
      </div>

      <nav style={{ flex: 1 }}>
        <SidebarItem icon={LayoutDashboard} label="Dashboard" to="/" />
        <SidebarItem icon={Package} label="Products" to="/products" />
        <SidebarItem icon={Tag} label="Categories" to="/categories" />
        <SidebarItem icon={Users} label="Inventory" to="/inventory" />
        <SidebarItem icon={Bell} label="Notifications" to="/notifications" />
        <SidebarItem icon={Settings} label="Settings" to="/settings" />
      </nav>

      <div style={{
        padding: '20px 12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        cursor: 'pointer',
        color: '#f43f5e',
        transition: 'all 0.3s ease'
      }}>
        <LogOut size={20} />
        <span style={{ fontWeight: '500' }}>Logout</span>
      </div>
    </aside>
  );
};

export default Sidebar;
