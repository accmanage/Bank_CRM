import React, { useState, useEffect } from 'react';
import { Customer, CustomerFormData } from '@/types/customer';
import { CustomerForm } from '@/components/CustomerForm';
import { CustomerList } from '@/components/CustomerList';
import { CustomerDetails } from '@/components/CustomerDetails';
import { StaffManagement } from '@/components/StaffManagement';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Plus, Users, CreditCard, Database, Building2, LogOut, Shield, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import {
  getStoredCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
  convertFileToBase64,
} from '@/utils/storage';
import { getAllStaff } from '@/utils/auth';

type ViewMode = 'dashboard' | 'customers' | 'add' | 'edit' | 'details' | 'staff';

export default function BankCRM() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(false);
  
  const { user, logout, isAdmin } = useAuth();

  useEffect(() => {
    loadCustomers();
  }, [user]);

  const loadCustomers = () => {
    if (!user) return;
    
    // Admin sees all customers, Staff sees only their assigned customers
    const storedCustomers = getStoredCustomers(isAdmin ? undefined : user.id);
    setCustomers(storedCustomers);
  };

  const handleAddCustomer = async (formData: CustomerFormData) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'> = { 
        ...formData,
        // Ensure assignedStaffId is set - either from form (admin) or current user (staff)
        assignedStaffId: formData.assignedStaffId || user.id
      };

      // Convert files to base64
      if (formData.panPhoto instanceof File) {
        customerData.panPhoto = await convertFileToBase64(formData.panPhoto);
      }
      if (formData.aadhaarPhoto instanceof File) {
        customerData.aadhaarPhoto = await convertFileToBase64(formData.aadhaarPhoto);
      }
      if (formData.debitCardPhoto instanceof File) {
        customerData.debitCardPhoto = await convertFileToBase64(formData.debitCardPhoto);
      }

      const newCustomer = addCustomer(customerData);
      
      // Only add to local state if it should be visible to current user
      if (isAdmin || newCustomer.assignedStaffId === user.id) {
        setCustomers(prev => [...prev, newCustomer]);
      }
      
      setViewMode('customers');
      toast.success('Customer added successfully!');
    } catch (error) {
      toast.error('Failed to add customer');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomer = async (formData: CustomerFormData) => {
    if (!selectedCustomer) return;
    
    setLoading(true);
    try {
      const updateData: Partial<Customer> = { ...formData };

      // Convert files to base64 if they are File objects
      if (formData.panPhoto instanceof File) {
        updateData.panPhoto = await convertFileToBase64(formData.panPhoto);
      }
      if (formData.aadhaarPhoto instanceof File) {
        updateData.aadhaarPhoto = await convertFileToBase64(formData.aadhaarPhoto);
      }
      if (formData.debitCardPhoto instanceof File) {
        updateData.debitCardPhoto = await convertFileToBase64(formData.debitCardPhoto);
      }

      const updatedCustomer = updateCustomer(selectedCustomer.id, updateData);
      if (updatedCustomer) {
        setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? updatedCustomer : c));
        setSelectedCustomer(updatedCustomer);
        setViewMode('details');
        toast.success('Customer updated successfully!');
      }
    } catch (error) {
      toast.error('Failed to update customer');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCustomer = (customerId: string) => {
    const success = deleteCustomer(customerId);
    if (success) {
      setCustomers(prev => prev.filter(c => c.id !== customerId));
      toast.success('Customer deleted successfully!');
    } else {
      toast.error('Failed to delete customer');
    }
  };

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setViewMode('details');
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setViewMode('edit');
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Bank CRM System
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage customer accounts, documents, and banking information
          </p>
        </div>
        <Button onClick={() => setViewMode('add')} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">
              Active bank customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Accounts</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">
              Active bank accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Debit Cards</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customers.length}</div>
            <p className="text-xs text-muted-foreground">
              Active debit cards
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Customers */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Customers</CardTitle>
          <CardDescription>
            Latest customer additions to the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No customers added yet</p>
              <Button 
                onClick={() => setViewMode('add')} 
                className="mt-4"
                variant="outline"
              >
                Add Your First Customer
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {customers.slice(-5).reverse().map((customer) => (
                <div 
                  key={customer.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleViewCustomer(customer)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {customer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-sm text-muted-foreground">{customer.accountNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{customer.ifscCode}</Badge>
                    <span className="text-sm text-muted-foreground">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (viewMode) {
      case 'dashboard':
        return renderDashboard();
      
      case 'customers':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold">All Customers</h1>
              <Button onClick={() => setViewMode('add')}>
                <Plus className="h-4 w-4 mr-2" />
                Add Customer
              </Button>
            </div>
            <CustomerList
              customers={customers}
              onView={handleViewCustomer}
              onEdit={handleEditCustomer}
              onDelete={handleDeleteCustomer}
            />
          </div>
        );

      case 'add':
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => setViewMode('dashboard')}>
                ← Back
              </Button>
              <h1 className="text-3xl font-bold">Add New Customer</h1>
            </div>
            <CustomerForm 
              onSubmit={handleAddCustomer} 
              isAdmin={isAdmin}
              staffList={getAllStaff()}
              currentUserId={user?.id || ''}
            />
          </div>
        );

      case 'edit':
        return selectedCustomer ? (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => setViewMode('details')}>
                ← Back
              </Button>
              <h1 className="text-3xl font-bold">Edit Customer</h1>
            </div>
            <CustomerForm
              onSubmit={handleUpdateCustomer}
              initialData={selectedCustomer}
              isEditing={true}
              isAdmin={isAdmin}
              staffList={getAllStaff()}
              currentUserId={user?.id || ''}
            />
          </div>
        ) : null;

      case 'details':
        return selectedCustomer ? (
          <CustomerDetails
            customer={selectedCustomer}
            onBack={() => setViewMode('customers')}
            onEdit={handleEditCustomer}
          />
        ) : null;

      case 'staff':
        return isAdmin ? <StaffManagement /> : null;

      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header with User Info */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Building2 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Bank CRM System</h1>
                <p className="text-sm text-muted-foreground">
                  Welcome back, {user?.name}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>
                    {user?.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="text-right">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <div className="flex items-center space-x-1">
                    {isAdmin ? (
                      <Shield className="h-3 w-3 text-orange-600" />
                    ) : (
                      <UserCheck className="h-3 w-3 text-blue-600" />
                    )}
                    <Badge variant={isAdmin ? "default" : "secondary"} className="text-xs">
                      {user?.role.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
              <Button variant="outline" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <Tabs 
            value={viewMode === 'add' || viewMode === 'edit' || viewMode === 'details' || viewMode === 'staff' ? (viewMode === 'staff' ? 'staff' : 'customers') : viewMode} 
            onValueChange={(value) => setViewMode(value as ViewMode)}
            className="w-full"
          >
            <TabsList className={isAdmin ? "grid w-full grid-cols-3" : "grid w-full grid-cols-2"}>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
              {isAdmin && <TabsTrigger value="staff">Staff Management</TabsTrigger>}
            </TabsList>
          </Tabs>
        </div>

        {/* Main Content */}
        {renderContent()}
      </div>
    </div>
  );
}