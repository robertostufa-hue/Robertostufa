
export interface Client extends CompanyProfile {
  id: string;
  name: string;
  createdAt: number;
}

export interface CompanyProfile {
  sector: string;
  zone: string;
  idealClient: string;
  mainOffer: string;
  objective: string;
  competitors: string;
}

export interface HistoryItem {
  id: string;
  clientId: string;
  timestamp: number;
  taskName: string;
  output: string;
  images?: string[];
}

// Updated TaskId to include 12 for the Quick Visual Studio
export type TaskId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface TaskDefinition {
  id: TaskId;
  name: string;
  icon: string;
  description: string;
  frequency: string;
  prompt: string;
  suggestedDay?: number; // 0 (Sun) to 6 (Sat)
}

export enum AppTab {
  HOME = 'home',
  CLIENTS = 'clients',
  PROFILE = 'profile',
  TASKS = 'tasks',
  HISTORY = 'history'
}
