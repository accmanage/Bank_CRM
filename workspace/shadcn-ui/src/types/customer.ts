export interface Customer {
  id: string;
  name: string;
  accountNumber: string;
  ifscCode: string;
  panNumber: string;
  panPhoto?: File | string;
  aadhaarNumber: string;
  aadhaarPhoto?: File | string;
  mobileNumber: string;
  accountOpeningDate: string;
  debitCardNumber: string;
  debitCardExpiryDate: string;
  debitCardCvv: string;
  debitCardPhoto?: File | string;
  assignedStaffId: string; // ID of the staff member who manages this customer
  createdAt: string;
  updatedAt: string;
}

export interface CustomerFormData {
  name: string;
  accountNumber: string;
  ifscCode: string;
  panNumber: string;
  panPhoto?: File;
  aadhaarNumber: string;
  aadhaarPhoto?: File;
  mobileNumber: string;
  accountOpeningDate: string;
  debitCardNumber: string;
  debitCardExpiryDate: string;
  debitCardCvv: string;
  debitCardPhoto?: File;
  assignedStaffId?: string; // Optional for form, will be set based on user role
}