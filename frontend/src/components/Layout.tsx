import Sidebar from './Sidebar';
import Navbar from './Navbar';
import type { ReactNode } from 'react';
const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0c111d', color: '#fff' }}>
      <Sidebar />
      <div style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ 
          marginTop: '70px', 
          padding: '32px',
          flex: 1
        }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
