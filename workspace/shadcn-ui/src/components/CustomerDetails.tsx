import React from 'react';
import { Customer } from '@/types/customer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Phone, Mail, CreditCard, Calendar, FileText } from 'lucide-react';

interface CustomerDetailsProps {
  customer: Customer;
  onBack: () => void;
  onEdit: (customer: Customer) => void;
}

export const CustomerDetails: React.FC<CustomerDetailsProps> = ({
  customer,
  onBack,
  onEdit,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const maskCardNumber = (cardNumber: string) => {
    if (cardNumber.length < 4) return cardNumber;
    return cardNumber.replace(/(\d{4})(\d{4})(\d{4})(\d{4})/, '$1 $2 $3 $4');
  };

  const ImageDisplay: React.FC<{ src?: string; alt: string; title: string }> = ({ src, alt, title }) => {
    if (!src) return null;
    
    return (
      <div className="space-y-2">
        <h4 className="font-medium text-sm">{title}</h4>
        <div className="border rounded-lg p-2">
          <img 
            src={src} 
            alt={alt} 
            className="max-w-full max-h-48 object-contain mx-auto"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Customer Details</h1>
        </div>
        <Button onClick={() => onEdit(customer)}>Edit Customer</Button>
      </div>

      <div className="grid gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={customer.panPhoto as string} alt={customer.name} />
                <AvatarFallback className="text-lg">
                  {customer.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl">{customer.name}</h2>
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{customer.mobileNumber}</span>
                </div>
              </div>
            </CardTitle>
          </CardHeader>
        </Card>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="font-medium text-muted-foreground">Account Number</p>
                <p className="text-lg font-mono">{customer.accountNumber}</p>
              </div>
              <div>
                <p className="font-medium text-muted-foreground">IFSC Code</p>
                <p className="text-lg font-mono">{customer.ifscCode}</p>
              </div>
            </div>
            <div>
              <p className="font-medium text-muted-foreground flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                Account Opening Date
              </p>
              <p className="text-lg">{formatDate(customer.accountOpeningDate)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Identity Documents */}
        <Card>
          <CardHeader>
            <CardTitle>Identity Documents</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-muted-foreground">PAN Number</p>
                  <Badge variant="secondary" className="text-sm">{customer.panNumber}</Badge>
                </div>
                <ImageDisplay 
                  src={customer.panPhoto as string} 
                  alt="PAN Card" 
                  title="PAN Card Photo"
                />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-muted-foreground">Aadhaar Number</p>
                  <Badge variant="outline" className="text-sm">
                    ****-****-{customer.aadhaarNumber.slice(-4)}
                  </Badge>
                </div>
                <ImageDisplay 
                  src={customer.aadhaarPhoto as string} 
                  alt="Aadhaar Card" 
                  title="Aadhaar Card Photo"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Debit Card Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5" />
              <span>Debit Card Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="font-medium text-muted-foreground">Card Number</p>
                <p className="text-lg font-mono">{maskCardNumber(customer.debitCardNumber)}</p>
              </div>
              <div>
                <p className="font-medium text-muted-foreground">Expiry Date</p>
                <p className="text-lg">{customer.debitCardExpiryDate}</p>
              </div>
              <div>
                <p className="font-medium text-muted-foreground">CVV</p>
                <p className="text-lg">***</p>
              </div>
            </div>
            <ImageDisplay 
              src={customer.debitCardPhoto as string} 
              alt="Debit Card" 
              title="Debit Card Photo"
            />
          </CardContent>
        </Card>

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle>Record Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-muted-foreground">Created At</p>
                <p>{formatDate(customer.createdAt)}</p>
              </div>
              <div>
                <p className="font-medium text-muted-foreground">Last Updated</p>
                <p>{formatDate(customer.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};