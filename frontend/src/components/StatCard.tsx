import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  trend: number;
  icon: any;
  color: string;
}

const StatCard = ({ title, value, trend, icon: Icon, color }: StatCardProps) => {
  const isPositive = trend >= 0;

  return (
    <div className="glass" style={{
      padding: '24px',
      borderRadius: '20px',
      backgroundColor: 'rgba(23, 32, 53, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      flex: 1,
      minWidth: '240px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '14px',
          backgroundColor: `${color}10`,
          border: `1px solid ${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Icon size={24} color={color} />
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 10px',
          borderRadius: '20px',
          backgroundColor: isPositive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(244, 63, 94, 0.1)',
          color: isPositive ? '#22c55e' : '#f43f5e',
          fontSize: '0.85rem',
          fontWeight: '600'
        }}>
          {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </div>
      </div>

      <div>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '4px' }}>{title}</p>
        <h3 style={{ fontSize: '1.8rem', fontWeight: '700', color: '#fff' }}>{value}</h3>
      </div>
    </div>
  );
};

export default StatCard;
