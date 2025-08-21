import { User, LoginCredentials, StaffFormData } from '@/types/auth';

const USERS_KEY = 'bank_crm_users';
const CURRENT_USER_KEY = 'bank_crm_current_user';

// Default admin user
const DEFAULT_ADMIN: User = {
  id: 'admin-001',
  username: 'admin',
  password: 'admin123',
  role: 'admin',
  name: 'System Administrator',
  email: 'admin@bankcrm.com',
  department: 'IT',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Default staff user for demo
const DEFAULT_STAFF: User = {
  id: 'staff-001',
  username: 'staff',
  password: 'staff123',
  role: 'staff',
  name: 'John Doe',
  email: 'john.doe@bankcrm.com',
  department: 'Customer Service',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const initializeDefaultUsers = (): void => {
  const existingUsers = getStoredUsers();
  if (existingUsers.length === 0) {
    const defaultUsers = [DEFAULT_ADMIN, DEFAULT_STAFF];
    saveUsers(defaultUsers);
  }
};

export const getStoredUsers = (): User[] => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading users:', error);
    return [];
  }
};

export const saveUsers = (users: User[]): void => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users:', error);
  }
};

export const authenticateUser = (credentials: LoginCredentials): User | null => {
  const users = getStoredUsers();
  const user = users.find(
    u => u.username === credentials.username && u.password === credentials.password
  );
  return user || null;
};

export const getCurrentUser = (): User | null => {
  try {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error loading current user:', error);
    return null;
  }
};

export const setCurrentUser = (user: User | null): void => {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (error) {
    console.error('Error saving current user:', error);
  }
};

export const addStaffMember = (staffData: StaffFormData): User => {
  const users = getStoredUsers();
  const newStaff: User = {
    ...staffData,
    id: generateId(),
    role: 'staff',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users.push(newStaff);
  saveUsers(users);
  return newStaff;
};

export const updateStaffMember = (id: string, updates: Partial<User>): User | null => {
  const users = getStoredUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveUsers(users);
  return users[index];
};

export const deleteStaffMember = (id: string): boolean => {
  const users = getStoredUsers();
  const filteredUsers = users.filter(u => u.id !== id || u.role === 'admin');
  if (filteredUsers.length === users.length) return false;
  
  saveUsers(filteredUsers);
  return true;
};

export const getAllStaff = (): User[] => {
  const users = getStoredUsers();
  return users.filter(u => u.role === 'staff');
};

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};