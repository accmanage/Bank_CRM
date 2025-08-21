import { Customer } from '@/types/customer';

const STORAGE_KEY = 'bank_crm_customers';

export const getStoredCustomers = (staffId?: string): Customer[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const allCustomers = stored ? JSON.parse(stored) : [];
    
    // If staffId is provided, filter customers assigned to that staff member
    if (staffId) {
      return allCustomers.filter((customer: Customer) => customer.assignedStaffId === staffId);
    }
    
    // Return all customers (for admin)
    return allCustomers;
  } catch (error) {
    console.error('Error loading customers:', error);
    return [];
  }
};

export const saveCustomers = (customers: Customer[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  } catch (error) {
    console.error('Error saving customers:', error);
  }
};

export const addCustomer = (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer => {
  const customers = getStoredCustomers(); // Get all customers for admin
  const newCustomer: Customer = {
    ...customer,
    id: generateId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  customers.push(newCustomer);
  saveCustomers(customers);
  return newCustomer;
};

export const updateCustomer = (id: string, updates: Partial<Customer>): Customer | null => {
  const customers = getStoredCustomers(); // Get all customers for admin
  const index = customers.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  customers[index] = {
    ...customers[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  saveCustomers(customers);
  return customers[index];
};

export const deleteCustomer = (id: string): boolean => {
  const customers = getStoredCustomers(); // Get all customers for admin
  const filteredCustomers = customers.filter(c => c.id !== id);
  if (filteredCustomers.length === customers.length) return false;
  
  saveCustomers(filteredCustomers);
  return true;
};

export const getCustomerById = (id: string): Customer | null => {
  const customers = getStoredCustomers(); // Get all customers for admin
  return customers.find(c => c.id === id) || null;
};

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const convertFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};