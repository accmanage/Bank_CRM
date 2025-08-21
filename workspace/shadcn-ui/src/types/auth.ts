export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'staff';
  name: string;
  email: string;
  department?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthContextType {
  user: User | null;
  login: (credentials: LoginCredentials) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export interface StaffFormData {
  username: string;
  password: string;
  name: string;
  email: string;
  department: string;
}