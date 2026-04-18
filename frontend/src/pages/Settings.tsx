import { NavLink, Routes, Route } from 'react-router-dom';
import { 
  User, 
  Shield, 
  Globe, 
  Bell, 
  Moon, 
  Cpu,
  Lock,
  Key,
  Code
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, to }: { icon: any, label: string, to: string }) => (
  <NavLink 
    to={to}
    end={to === '/settings'}
    style={({ isActive }) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      borderRadius: '12px',
      cursor: 'pointer',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      color: isActive ? '#38bdf8' : '#94a3b8',
      backgroundColor: isActive ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
      fontWeight: isActive ? '600' : '400'
    })}
  >
    <Icon size={20} />
    {label}
  </NavLink>
);

const Profile = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>Public Profile</h3>
    <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>How others see you in the system.</p>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div>
        <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Display Name</label>
        <input type="text" defaultValue="Admin Owner" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
      </div>
      <div>
        <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Role</label>
        <select style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
          <option>Super Administrator</option>
          <option>Editor</option>
        </select>
      </div>
    </div>
    <button style={{ marginTop: '32px', padding: '12px 24px', borderRadius: '12px', backgroundColor: '#38bdf8', color: '#0c111d', fontWeight: '700' }}>Save Profile</button>
  </div>
);

const Security = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>Security Settings</h3>
    <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '24px' }}>Protect your account with advanced security measures.</p>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="glass" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(34, 197, 94, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Lock size={20} color="#22c55e" /></div>
        <div style={{ flex: 1 }}><h4 style={{ color: '#fff' }}>Two-Factor Auth</h4><p style={{ color: '#64748b', fontSize: '0.8rem' }}>Extra security layer.</p></div>
        <button style={{ padding: '8px 16px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}>Enable</button>
      </div>
      <div className="glass" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Key size={20} color="#38bdf8" /></div>
        <div style={{ flex: 1 }}><h4 style={{ color: '#fff' }}>Change Password</h4><p style={{ color: '#64748b', fontSize: '0.8rem' }}>Last updated 3 months ago.</p></div>
        <button style={{ padding: '8px 16px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff' }}>Update</button>
      </div>
    </div>
  </div>
);

const Localization = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '24px' }}>Language & Region</h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div><label style={{ display: 'block', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '8px' }}>Interface Language</label>
      <select style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}><option>English (US)</option></select></div>
    </div>
  </div>
);

const Prefs = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '24px' }}>Notification Preferences</h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#94a3b8' }}>Low Stock Email Alerts</span><div style={{ width: '44px', height: '24px', backgroundColor: '#38bdf8', borderRadius: '12px' }}></div></div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#94a3b8' }}>Security Notifications</span><div style={{ width: '44px', height: '24px', backgroundColor: '#1e293b', borderRadius: '12px' }}></div></div>
    </div>
  </div>
);

const Appearance = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '24px' }}>Appearance</h3>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      <div style={{ padding: '24px', borderRadius: '16px', border: '2px solid #38bdf8', backgroundColor: 'rgba(56, 189, 248, 0.05)' }}>
        <Moon size={24} color="#38bdf8" /><h4 style={{ color: '#fff', marginTop: '12px' }}>Dark Mode</h4>
      </div>
    </div>
  </div>
);

const APIIntegrations = () => (
  <div className="animate-fade">
    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#fff', marginBottom: '24px' }}>API Keys</h3>
    <div className="glass" style={{ padding: '20px', borderRadius: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}><Code size={20} color="#38bdf8" /><span style={{ color: '#fff' }}>Secret Key</span></div>
      <input type="password" value="sk_test_51MzS..." readOnly style={{ width: '100%', padding: '12px', borderRadius: '10px', backgroundColor: 'rgba(0,0,0,0.2)', border: 'none', color: '#64748b' }} />
    </div>
  </div>
);

const Settings = () => {
  return (
    <div className="animate-fade">
      <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '32px', color: '#fff' }}>Settings</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '48px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <SidebarItem icon={User} label="Profile" to="/settings" />
          <SidebarItem icon={Shield} label="Security" to="/settings/security" />
          <SidebarItem icon={Globe} label="Localization" to="/settings/localization" />
          <SidebarItem icon={Bell} label="Notifications" to="/settings/notifications" />
          <SidebarItem icon={Moon} label="Appearance" to="/settings/appearance" />
          <SidebarItem icon={Cpu} label="API & Integrations" to="/settings/api" />
        </div>
        <div className="glass" style={{ padding: '32px', borderRadius: '24px', minHeight: '400px' }}>
          <Routes>
            <Route path="/" element={<Profile />} />
            <Route path="/security" element={<Security />} />
            <Route path="/localization" element={<Localization />} />
            <Route path="/notifications" element={<Prefs />} />
            <Route path="/appearance" element={<Appearance />} />
            <Route path="/api" element={<APIIntegrations />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Settings;
