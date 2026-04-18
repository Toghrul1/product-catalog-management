import { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Users, 
  TrendingUp, 
  Package,
  Calendar,
  Download,
  Loader2
} from 'lucide-react';
import StatCard from '../components/StatCard';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import api from '../services/api';

const data = [
  { name: 'Jan', sales: 4000, products: 2400 },
  { name: 'Feb', sales: 3000, products: 1398 },
  { name: 'Mar', sales: 2000, products: 9800 },
  { name: 'Apr', sales: 2780, products: 3908 },
  { name: 'May', sales: 1890, products: 4800 },
  { name: 'Jun', sales: 2390, products: 3800 },
  { name: 'Jul', sales: 3490, products: 4300 },
];

const categoryData = [
  { name: 'Electronics', value: 400, color: '#38bdf8' },
  { name: 'Audio', value: 300, color: '#818cf8' },
  { name: 'Accessories', value: 300, color: '#8b5cf6' },
  { name: 'Furniture', value: 200, color: '#c084fc' },
];

const Overview = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.stats.get();
        setStats(response.data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={48} className="animate-spin" color="#38bdf8" />
      </div>
    );
  }

  return (
    <div className="animate-fade">
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontStyle: 'normal', fontWeight: '700', letterSpacing: '-0.02em', marginBottom: '8px', color: '#fff' }}>Dashboard Overview</h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>Welcome back! Here's what's happening today.</p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '12px',
            fontSize: '0.9rem',
            fontWeight: '600',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff'
          }}>
            <Calendar size={18} />
            <span>Today, {new Date().toLocaleDateString()}</span>
          </button>
          
          <button style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: '12px',
            fontSize: '0.9rem',
            fontWeight: '600',
            backgroundColor: '#38bdf8',
            color: '#0c111d'
          }}>
            <Download size={18} />
            <span>Export Data</span>
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <StatCard title="Total Revenue" value={`$${stats?.totalRevenue?.toLocaleString() || 0}`} trend={12.5} icon={TrendingUp} color="#38bdf8" />
        <StatCard title="Active Products" value={stats?.activeProducts?.toString() || '0'} trend={3.2} icon={Package} color="#818cf8" />
        <StatCard title="Total Categories" value={stats?.totalCategories?.toString() || '0'} trend={0} icon={ShoppingBag} color="#8b5cf6" />
        <StatCard title="Registered Users" value={stats?.registeredUsers?.toString() || '0'} trend={1.4} icon={Users} color="#c084fc" />
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.8fr 1fr',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <div style={{
          backgroundColor: 'rgba(23, 32, 53, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '24px',
          borderRadius: '24px',
          height: '450px'
        }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '24px', color: '#fff' }}>Revenue Analytics</h3>
          <div style={{ width: '100%', height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#38bdf8' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{
          backgroundColor: 'rgba(23, 32, 53, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '24px',
          borderRadius: '24px',
          height: '450px'
        }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '24px', color: '#fff' }}>Sales by Category</h3>
          <div style={{ width: '100%', height: '350px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
