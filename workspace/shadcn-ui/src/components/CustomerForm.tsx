import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { CustomerFormData } from '@/types/customer';
import { User } from '@/types/auth';
import { convertFileToBase64 } from '@/utils/storage';

interface CustomerFormProps {
  onSubmit: (data: CustomerFormData) => void;
  initialData?: Partial<CustomerFormData>;
  isEditing?: boolean;
  isAdmin?: boolean;
  staffList?: User[];
  currentUserId?: string;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  onSubmit,
  initialData = {},
  isEditing = false,
  isAdmin = false,
  staffList = [],
  currentUserId = '',
}) => {
  const [formData, setFormData] = useState<CustomerFormData>({
    name: initialData.name || '',
    accountNumber: initialData.accountNumber || '',
    ifscCode: initialData.ifscCode || '',
    panNumber: initialData.panNumber || '',
    aadhaarNumber: initialData.aadhaarNumber || '',
    mobileNumber: initialData.mobileNumber || '',
    accountOpeningDate: initialData.accountOpeningDate || '',
    debitCardNumber: initialData.debitCardNumber || '',
    debitCardExpiryDate: initialData.debitCardExpiryDate || '',
    debitCardCvv: initialData.debitCardCvv || '',
    assignedStaffId: initialData.assignedStaffId || (isAdmin ? '' : currentUserId),
  });

  const [files, setFiles] = useState<{
    panPhoto?: File;
    aadhaarPhoto?: File;
    debitCardPhoto?: File;
  }>({});

  const handleInputChange = (field: keyof CustomerFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field: 'panPhoto' | 'aadhaarPhoto' | 'debitCardPhoto', file: File | null) => {
    if (file) {
      setFiles(prev => ({ ...prev, [field]: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData: CustomerFormData = { ...formData };
    
    // Convert files to base64
    if (files.panPhoto) {
      submitData.panPhoto = files.panPhoto;
    }
    if (files.aadhaarPhoto) {
      submitData.aadhaarPhoto = files.aadhaarPhoto;
    }
    if (files.debitCardPhoto) {
      submitData.debitCardPhoto = files.debitCardPhoto;
    }

    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Basic customer details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label htmlFor="mobile">Mobile Number *</Label>
              <Input
                id="mobile"
                type="tel"
                value={formData.mobileNumber}
                onChange={(e) => handleInputChange('mobileNumber', e.target.value)}
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Bank account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number *</Label>
              <Input
                id="accountNumber"
                value={formData.accountNumber}
                onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ifscCode">IFSC Code *</Label>
              <Input
                id="ifscCode"
                value={formData.ifscCode}
                onChange={(e) => handleInputChange('ifscCode', e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="accountOpeningDate">Account Opening Date *</Label>
            <Input
              id="accountOpeningDate"
              type="date"
              value={formData.accountOpeningDate}
              onChange={(e) => handleInputChange('accountOpeningDate', e.target.value)}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Identity Documents</CardTitle>
          <CardDescription>PAN and Aadhaar information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="panNumber">PAN Number *</Label>
              <Input
                id="panNumber"
                value={formData.panNumber}
                onChange={(e) => handleInputChange('panNumber', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="panPhoto">PAN Photo</Label>
              <Input
                id="panPhoto"
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('panPhoto', e.target.files?.[0] || null)}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="aadhaarNumber">Aadhaar Number *</Label>
              <Input
                id="aadhaarNumber"
                value={formData.aadhaarNumber}
                onChange={(e) => handleInputChange('aadhaarNumber', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="aadhaarPhoto">Aadhaar Photo</Label>
              <Input
                id="aadhaarPhoto"
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('aadhaarPhoto', e.target.files?.[0] || null)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Debit Card Information</CardTitle>
          <CardDescription>Card details and photo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="debitCardNumber">Card Number *</Label>
              <Input
                id="debitCardNumber"
                value={formData.debitCardNumber}
                onChange={(e) => handleInputChange('debitCardNumber', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="debitCardExpiryDate">Expiry Date *</Label>
              <Input
                id="debitCardExpiryDate"
                type="month"
                value={formData.debitCardExpiryDate}
                onChange={(e) => handleInputChange('debitCardExpiryDate', e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="debitCardCvv">CVV *</Label>
              <Input
                id="debitCardCvv"
                type="password"
                maxLength={4}
                value={formData.debitCardCvv}
                onChange={(e) => handleInputChange('debitCardCvv', e.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="debitCardPhoto">Card Photo</Label>
            <Input
              id="debitCardPhoto"
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange('debitCardPhoto', e.target.files?.[0] || null)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Staff Assignment (Admin Only) */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Staff Assignment</CardTitle>
            <CardDescription>Assign this customer to a staff member</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="assignedStaff">Assigned Staff Member *</Label>
              <Select 
                value={formData.assignedStaffId} 
                onValueChange={(value) => handleInputChange('assignedStaffId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {staffList.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.name} ({staff.department})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4">
        <Button type="submit" className="flex-1" disabled={isAdmin && !formData.assignedStaffId}>
          {isEditing ? 'Update Customer' : 'Add Customer'}
        </Button>
      </div>
    </form>
  );
};