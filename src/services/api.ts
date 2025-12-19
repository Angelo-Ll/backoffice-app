// src/services/api.ts
import axios, { AxiosResponse } from 'axios';

export const API_BASE_URL = 'http://localhost:3000/api/v1';

// Crea una instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Define las interfaces de tu API
export interface DashboardStats {
  totalUsuarios: number;
  usuariosActivos: number;
  totalTareas: number;
  tareasCompletadas: number;
  tareasHoy: number;
  tareasPorCategoria: Array<{
    categoria: string;
    totalTareas: number;
  }>;
  fechaConsulta: string;
  mensaje?: string;
  error?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    try {
      console.log('📡 Llamando a API: /dashboard/stats');
      const response: AxiosResponse<ApiResponse<DashboardStats>> = await api.get('/dashboard/stats');
      console.log('📡 Respuesta API:', response.data);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('❌ Error fetching stats:', error);
      
      // Si es un error de conexión, muestra más detalles
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED') {
          throw new Error('No se puede conectar al servidor. Verifica que la API esté corriendo en http://localhost:3000');
        } else if (error.response) {
          throw new Error(`Error ${error.response.status}: ${error.response.data?.message || 'Error del servidor'}`);
        } else if (error.request) {
          throw new Error('No se recibió respuesta del servidor');
        }
      }
      
      throw error;
    }
  },
  
  getUsers: async (page: number = 1, limit: number = 20) => {
    try {
      const response = await api.get('/dashboard/usuarios', {
        params: { pagina: page, limite: limit }
      });
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  },
  
  getRecentTasks: async () => {
    try {
      const response = await api.get('/dashboard/tareas/recientes');
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Error fetching recent tasks:', error);
      throw error;
    }
  }
};

// Función de prueba para verificar conexión
export const testConnection = async (): Promise<boolean> => {
  try {
    console.log('🔍 Probando conexión con API...');
    const response = await api.get('/dashboard/stats', { timeout: 5000 });
    console.log('✅ Conexión exitosa:', response.status);
    return true;
  } catch (error) {
    console.error('❌ Error de conexión:', error);
    return false;
  }
};

export default api;