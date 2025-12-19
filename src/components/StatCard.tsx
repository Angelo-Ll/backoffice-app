// src/components/StatCard.tsx
import React from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: string;
  color: string;
  loading?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, loading }) => {
  return (
    <div className="stat-card" style={{ borderColor: color, backgroundColor: `${color}10` }}>
      <div className="stat-header">
        <span className="stat-icon" style={{ color }}>{icon}</span>
        <h3>{title}</h3>
      </div>
      
      {loading ? (
        <div className="stat-loading">Cargando...</div>
      ) : (
        <div className="stat-value" style={{ color }}>{value.toLocaleString()}</div>
      )}
    </div>
  );
};

export default StatCard;