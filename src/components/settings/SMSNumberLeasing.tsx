import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  useAvailableNumbers,
  useUserLeasedNumbers,
  useLeaseNumber,
  useRenewLease,
  useReleaseNumber,
  useLeaseStatistics
} from '@/features/lease-model/hooks';
import { type LeaseFilters } from '@/features/lease-model/calls';

const SMSNumberLeasing: React.FC = () => {
  const { toast } = useToast();
  const [filters, setFilters] = useState<LeaseFilters>({});
  const [selectedTab, setSelectedTab] = useState('available');

  // API hooks
  const { data: availableNumbers, isLoading: loadingAvailable } = useAvailableNumbers(filters);
  const { data: userLeasedNumbers, isLoading: loadingLeased } = useUserLeasedNumbers();
  const { data: statistics } = useLeaseStatistics();
  
  const leaseNumberMutation = useLeaseNumber();
  const renewLeaseMutation = useRenewLease();
  const releaseNumberMutation = useReleaseNumber();

  // Handle leasing a number
  const handleLeaseNumber = async (phoneNumber: string) => {
    try {
      const result = await leaseNumberMutation.mutateAsync({ phoneNumber });
      if (result.success) {
        toast({
          title: 'Success',
          description: 'Phone number leased successfully!',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to lease number',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to lease number',
        variant: 'destructive',
      });
    }
  };

  // Handle renewing a lease
  const handleRenewLease = async (phoneNumber: string) => {
    try {
      const result = await renewLeaseMutation.mutateAsync({ phoneNumber, additionalDays: 30 });
      if (result.success) {
        toast({
          title: 'Success',
          description: 'Lease renewed successfully!',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to renew lease',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to renew lease',
        variant: 'destructive',
      });
    }
  };

  // Handle releasing a number
  const handleReleaseNumber = async (phoneNumber: string) => {
    if (!confirm('Are you sure you want to release this number? It will be returned to the available pool.')) {
      return;
    }

    try {
      const result = await releaseNumberMutation.mutateAsync({ phoneNumber });
      if (result.success) {
        toast({
          title: 'Success',
          description: 'Phone number released successfully!',
        });
      } else {
        toast({
          title: 'Error',
          description: result.error || 'Failed to release number',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to release number',
        variant: 'destructive',
      });
    }
  };

  // Filter component
  const FilterSection = () => (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Filters</CardTitle>
        <CardDescription>Filter available numbers by your preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="country">Country</Label>
            <Select
              value={filters.country || ''}
              onValueChange={(value) => setFilters((prev: LeaseFilters) => ({ ...prev, country: value || undefined }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="US">United States</SelectItem>
                <SelectItem value="CA">Canada</SelectItem>
                <SelectItem value="UK">United Kingdom</SelectItem>
                <SelectItem value="AU">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="maxPrice">Max Monthly Price ($)</Label>
            <Input
              id="maxPrice"
              type="number"
              placeholder="50"
              value={filters.maxPrice || ''}
              onChange={(e) => setFilters((prev: LeaseFilters) => ({ 
                ...prev, 
                maxPrice: e.target.value ? parseFloat(e.target.value) : undefined 
              }))}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="isTollFree">Toll Free</Label>
            <Select
              value={filters.isTollFree?.toString() || ''}
              onValueChange={(value) => setFilters((prev: LeaseFilters) => ({ 
                ...prev, 
                isTollFree: value === 'true' ? true : value === 'false' ? false : undefined 
              }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Toll Free Only</SelectItem>
                <SelectItem value="false">Non-Toll Free Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="supportsSMS">SMS Support</Label>
            <Select
              value={filters.supportsSMS?.toString() || ''}
              onValueChange={(value) => setFilters((prev: LeaseFilters) => ({ 
                ...prev, 
                supportsSMS: value === 'true' ? true : value === 'false' ? false : undefined 
              }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Any" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">SMS Only</SelectItem>
                <SelectItem value="false">No SMS</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setFilters({})}
          >
            Clear Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  // Available numbers component
  const AvailableNumbers = () => (
    <div className="space-y-4">
      {loadingAvailable ? (
        <div className="text-center py-8">Loading available numbers...</div>
      ) : availableNumbers && availableNumbers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableNumbers.map((number) => (
            <Card key={number.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{number.phoneNumber}</h3>
                    <p className="text-sm text-gray-600">
                      {number.city && number.state ? `${number.city}, ${number.state}` : number.country}
                    </p>
                  </div>
                  <Badge variant="secondary">Available</Badge>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Monthly:</span>
                    <span className="font-semibold">${number.monthlyPrice}</span>
                  </div>
                  {number.setupFee && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Setup:</span>
                      <span className="font-semibold">${number.setupFee}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {number.isTollFree && <Badge variant="outline">Toll Free</Badge>}
                  {number.supportsSMS && <Badge variant="outline">SMS</Badge>}
                  {number.supportsVoice && <Badge variant="outline">Voice</Badge>}
                </div>
                
                <Button
                  onClick={() => handleLeaseNumber(number.phoneNumber)}
                  disabled={leaseNumberMutation.isPending}
                  className="w-full"
                >
                  {leaseNumberMutation.isPending ? 'Leasing...' : 'Lease Number'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No numbers available with the current filters.
        </div>
      )}
    </div>
  );

  // User's leased numbers component
  const UserLeasedNumbers = () => (
    <div className="space-y-4">
      {loadingLeased ? (
        <div className="text-center py-8">Loading your leased numbers...</div>
      ) : userLeasedNumbers && userLeasedNumbers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {userLeasedNumbers.map((number) => (
            <Card key={number.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{number.phoneNumber}</h3>
                    <p className="text-sm text-gray-600">
                      {number.city && number.state ? `${number.city}, ${number.state}` : number.country}
                    </p>
                  </div>
                  <Badge variant="default">Leased</Badge>
                </div>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Monthly:</span>
                    <span className="font-semibold">${number.monthlyPrice}</span>
                  </div>
                  {number.expiresAt && (
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Expires:</span>
                      <span className="font-semibold">
                        {new Date(number.expiresAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {number.isTollFree && <Badge variant="outline">Toll Free</Badge>}
                  {number.supportsSMS && <Badge variant="outline">SMS</Badge>}
                  {number.supportsVoice && <Badge variant="outline">Voice</Badge>}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleRenewLease(number.phoneNumber)}
                    disabled={renewLeaseMutation.isPending}
                    className="flex-1"
                  >
                    {renewLeaseMutation.isPending ? 'Renewing...' : 'Renew'}
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleReleaseNumber(number.phoneNumber)}
                    disabled={releaseNumberMutation.isPending}
                    className="flex-1"
                  >
                    {releaseNumberMutation.isPending ? 'Releasing...' : 'Release'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          You don't have any leased numbers yet.
        </div>
      )}
    </div>
  );

  // Statistics component
  const Statistics = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-blue-600">
            {statistics?.availableNumbers || 0}
          </div>
          <p className="text-sm text-gray-600">Available Numbers</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-green-600">
            {statistics?.leasedNumbers || 0}
          </div>
          <p className="text-sm text-gray-600">Your Leased Numbers</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-purple-600">
            ${statistics?.totalRevenue || 0}
          </div>
          <p className="text-sm text-gray-600">Monthly Revenue</p>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">SMS Number Leasing</h2>
        <p className="text-muted-foreground">
          Browse and lease SMS phone numbers for your campaigns
        </p>
      </div>

      <Statistics />

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="available">Available Numbers</TabsTrigger>
          <TabsTrigger value="leased">Your Leased Numbers</TabsTrigger>
        </TabsList>
        
        <TabsContent value="available" className="space-y-4">
          <FilterSection />
          <AvailableNumbers />
        </TabsContent>
        
        <TabsContent value="leased" className="space-y-4">
          <UserLeasedNumbers />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SMSNumberLeasing;
