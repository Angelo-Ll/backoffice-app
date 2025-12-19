import { useState, useEffect } from 'react';
import './App.css';
import StatCard from './components/StatCard';
import { dashboardService, DashboardStats, testConnection,API_BASE_URL  } from './services/api';



function App() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        setApiStatus('checking');
        const isConnected = await testConnection();
        setApiStatus(isConnected ? 'connected' : 'disconnected');
        return isConnected;
      } catch (err) {
        setApiStatus('disconnected');
        return false;
      }
    };

    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const isConnected = await checkApiStatus();
        
        if (!isConnected) {
          throw new Error('No se pudo conectar a la API.');
        }
        
        const data = await dashboardService.getStats();
        setStats(data);
        
      } catch (err: any) {
        setError(err.message || 'Error al cargar los datos.');
        
        // Datos de ejemplo en caso de error
        setStats({
          totalUsuarios: 1250,
          usuariosActivos: 450,
          totalTareas: 5000,
          tareasCompletadas: 3240,
          tareasHoy: 45,
          tareasPorCategoria: [
            { categoria: 'Trabajo', totalTareas: 1200 },
            { categoria: 'Personal', totalTareas: 800 },
            { categoria: 'Estudio', totalTareas: 600 }
          ],
          fechaConsulta: new Date().toISOString(),
          mensaje: 'Datos de ejemplo - API no disponible'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    
    const interval = setInterval(() => {
      if (apiStatus === 'connected') {
        fetchStats();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [apiStatus]);

  const getApiStatusBadge = () => {
    switch (apiStatus) {
      case 'connected':
        return <span className="status-badge connected">✅ API Conectada</span>;
      case 'disconnected':
        return <span className="status-badge disconnected">❌ API Desconectada</span>;
      default:
        return <span className="status-badge checking">🔄 Conectando...</span>;
    }
  };

  return (
    <div className="App">
      <header>
        <div className="header-content">
          <div>
            <h1>📊 BackOffice - Panel de Administración</h1>
            <p>Datos en tiempo real de tu aplicación</p>
          </div>
          {getApiStatusBadge()}
        </div>
        
        {stats?.fechaConsulta && (
          <small className="update-time">
            Última actualización: {new Date(stats.fechaConsulta).toLocaleString()}
          </small>
        )}
      </header>

      {error && (
        <div className="error-message">
          <div className="error-content">
            <span className="error-icon">⚠️</span>
            <div>
              <strong>Error:</strong> {error}
              {apiStatus === 'disconnected' && (
                <div className="error-details">
                  <p>Asegúrate de:</p>
                  <ul>
                    <li>Tu servidor Node.js esté corriendo en <code>http://localhost:3000</code></li>
                    <li>Hayas creado el endpoint <code>/api/v1/dashboard/stats</code></li>
                    <li>La base de datos esté conectada</li>
                  </ul>
                  {stats?.mensaje?.includes('ejemplo') && (
                    <p className="sample-data-notice">
                      Mostrando datos de ejemplo
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <StatCard 
          title="Usuarios Registrados" 
          value={loading ? '...' : stats?.totalUsuarios || 0}
          icon="👥"
          color="#1976d2"
          loading={loading}
        />
        
        <StatCard 
          title="Usuarios Activos (30 días)" 
          value={loading ? '...' : stats?.usuariosActivos || 0}
          icon="✅"
          color="#2e7d32"
          loading={loading}
        />
        
        <StatCard 
          title="Total Tareas" 
          value={loading ? '...' : stats?.totalTareas || 0}
          icon="📝"
          color="#9c27b0"
          loading={loading}
        />
        
        <StatCard 
          title="Tareas Completadas" 
          value={loading ? '...' : stats?.tareasCompletadas || 0}
          icon="✔️"
          color="#ed6c02"
          loading={loading}
        />
        
        <StatCard 
          title="Tareas Hoy" 
          value={loading ? '...' : stats?.tareasHoy || 0}
          icon="📅"
          color="#0288d1"
          loading={loading}
        />
        
        <StatCard 
          title="% Completadas" 
          value={loading ? '...' : stats && stats.totalTareas > 0 
            ? `${Math.round((stats.tareasCompletadas / stats.totalTareas) * 100)}%` 
            : '0%'
          }
          icon="📊"
          color="#7b1fa2"
          loading={loading}
        />
      </div>

      {stats?.tareasPorCategoria && stats.tareasPorCategoria.length > 0 && (
        <div className="category-section">
          <div className="section-header">
            <h2>📈 Tareas por Categoría</h2>
            {stats?.mensaje?.includes('ejemplo') && (
              <span className="sample-badge">Datos de ejemplo</span>
            )}
          </div>
          
          <div className="category-grid">
            {stats.tareasPorCategoria.map((item, index) => {
              const colors = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#0288d1'];
              const color = colors[index % colors.length];
              
              return (
                <div key={item.categoria} className="category-card" style={{ borderLeftColor: color }}>
                  <h4>{item.categoria}</h4>
                  <p className="category-count" style={{ color }}>{item.totalTareas}</p>
                  <small>
                    {stats.totalTareas > 0 
                      ? `${Math.round((item.totalTareas / stats.totalTareas) * 100)}% del total`
                      : '0%'
                    }
                  </small>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="views-section">
        <h2>Vistas del BackOffice</h2>
        <div className="buttons-container">
          <button 
            onClick={() => {
              if (apiStatus === 'connected') {
                window.location.href = '#usuarios';
              } else {
                alert('Conecta la API primero para ver los usuarios reales');
              }
            }}
            className={`nav-button ${apiStatus === 'connected' ? 'connected' : 'disabled'}`}
          >
            <span>👥</span>
            <span>Gestión de Usuarios</span>
          </button>
          
          <button 
            onClick={() => window.location.href = '#tareas'}
            className="nav-button"
          >
            <span>📊</span>
            <span>Análisis de Tareas</span>
          </button>
          
          <button 
            onClick={() => window.location.href = '#categorias'}
            className="nav-button"
          >
            <span>🏷️</span>
            <span>Gestión de Categorías</span>
          </button>
        </div>
        
        <div className="api-info">
          <p>
            <strong>URL de la API:</strong> <code>{API_BASE_URL}</code>
          </p>
          <p>
            <strong>Endpoint principal:</strong> <code>{API_BASE_URL}/dashboard/stats</code>
          </p>
          <button 
            onClick={() => window.open(`${API_BASE_URL}/dashboard/stats`, '_blank')}
            className="test-button"
          >
            🔗 Probar endpoint en nueva pestaña
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;