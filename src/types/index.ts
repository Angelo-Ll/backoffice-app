// src/types/index.ts
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  taskCount: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalDownloads: number;
  activeUsers: number;
  tasksCompleted: number;
  tasksPending: number;
}

export interface CategoryStats {
  category: string;
  count: number;
  color?: string;
}