import React, { useState, useEffect } from 'react';
import { User, StaffFormData } from '@/types/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Plus, Edit, Trash2, Users, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { addStaffMember, updateStaffMember, deleteStaffMember, getAllStaff } from '@/utils/auth';

export const StaffManagement: React.FC = () => {
  const [staff, setStaff] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = () => {
    const allStaff = getAllStaff();
    setStaff(allStaff);
  };

  const handleAddStaff = (formData: StaffFormData) => {
    try {
      const newStaff = addStaffMember(formData);
      setStaff(prev => [...prev, newStaff]);
      setIsAddDialogOpen(false);
      toast.success('Staff member added successfully!');
    } catch (error) {
      toast.error('Failed to add staff member');
    }
  };

  const handleUpdateStaff = (formData: StaffFormData) => {
    if (!selectedStaff) return;
    
    try {
      const updatedStaff = updateStaffMember(selectedStaff.id, formData);
      if (updatedStaff) {
        setStaff(prev => prev.map(s => s.id === selectedStaff.id ? updatedStaff : s));
        setIsEditDialogOpen(false);
        setSelectedStaff(null);
        toast.success('Staff member updated successfully!');
      }
    } catch (error) {
      toast.error('Failed to update staff member');
    }
  };

  const handleDeleteStaff = (staffId: string) => {
    try {
      const success = deleteStaffMember(staffId);
      if (success) {
        setStaff(prev => prev.filter(s => s.id !== staffId));
        toast.success('Staff member deleted successfully!');
      } else {
        toast.error('Cannot delete this staff member');
      }
    } catch (error) {
      toast.error('Failed to delete staff member');
    }
  };

  const filteredStaff = staff.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.department?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Users className="h-6 w-6" />
            Staff Management
          </h2>
          <p className="text-muted-foreground">Manage staff members and their access</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Staff Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
              <DialogDescription>
                Create a new staff account with system access.
              </DialogDescription>
            </DialogHeader>
            <StaffForm onSubmit={handleAddStaff} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search staff by name, username, email, or department..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1"
        />
      </div>

      {/* Staff Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staff.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{staff.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(staff.map(s => s.department).filter(Boolean)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff List */}
      <div className="grid gap-4">
        {filteredStaff.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {staff.length === 0 ? 'No staff members added yet.' : 'No staff match your search.'}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredStaff.map((member) => (
            <Card key={member.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{member.name}</CardTitle>
                    <CardDescription>{member.email}</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Dialog 
                      open={isEditDialogOpen && selectedStaff?.id === member.id} 
                      onOpenChange={(open) => {
                        setIsEditDialogOpen(open);
                        if (open) setSelectedStaff(member);
                        else setSelectedStaff(null);
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                          <DialogTitle>Edit Staff Member</DialogTitle>
                          <DialogDescription>
                            Update staff member information.
                          </DialogDescription>
                        </DialogHeader>
                        <StaffForm 
                          onSubmit={handleUpdateStaff} 
                          initialData={member}
                          isEditing
                        />
                      </DialogContent>
                    </Dialog>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Staff Member</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {member.name}? This will remove their system access.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteStaff(member.id)}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Username</p>
                    <p className="text-sm">{member.username}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Department</p>
                    <Badge variant="secondary">{member.department}</Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Created</p>
                    <p className="text-sm">{formatDate(member.createdAt)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

interface StaffFormProps {
  onSubmit: (data: StaffFormData) => void;
  initialData?: Partial<User>;
  isEditing?: boolean;
}

const StaffForm: React.FC<StaffFormProps> = ({ onSubmit, initialData = {}, isEditing = false }) => {
  const [formData, setFormData] = useState<StaffFormData>({
    username: initialData.username || '',
    password: initialData.password || '',
    name: initialData.name || '',
    email: initialData.email || '',
    department: initialData.department || '',
  });

  const handleInputChange = (field: keyof StaffFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="username">Username *</Label>
        <Input
          id="username"
          value={formData.username}
          onChange={(e) => handleInputChange('username', e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="password">Password *</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => handleInputChange('password', e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => handleInputChange('email', e.target.value)}
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="department">Department *</Label>
        <Input
          id="department"
          value={formData.department}
          onChange={(e) => handleInputChange('department', e.target.value)}
          required
        />
      </div>

      <DialogFooter>
        <Button type="submit" className="w-full">
          {isEditing ? 'Update Staff Member' : 'Add Staff Member'}
        </Button>
      </DialogFooter>
    </form>
  );
};