'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  ArrowRight,
  CheckCircle,
  Info,
  AlertCircle
} from 'lucide-react';

interface DefaultCsvFieldsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  isLoading?: boolean;
}

export const DefaultCsvFieldsModal: React.FC<DefaultCsvFieldsModalProps> = ({
  isOpen,
  onClose,
  onContinue,
  isLoading = false
}) => {
  const defaultCsvFields = [
    'first_name',
    'last_name', 
    'email',
    'company',
    'title',
    'phone',
    'linkedin_url'
  ];

  const recommendedFields = [
    'industry',
    'company_size',
    'location',
    'website'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900 flex items-center">
            <FileText className="h-6 w-6 mr-2 text-blue-600" />
            CSV Upload Requirements
          </DialogTitle>
          <p className="text-gray-600 mt-2">
            Please ensure your CSV file includes the required fields for optimal campaign performance.
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Required Fields Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-emerald-600" />
              Required CSV Fields
            </h3>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-800 mb-2">
                    Your CSV file must include these fields:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {defaultCsvFields.map((field, index) => (
                      <Badge key={index} variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Recommended Fields Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Info className="h-5 w-5 mr-2 text-blue-600" />
              Recommended Additional Fields
            </h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-2">
                    These fields will improve your campaign targeting:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recommendedFields.map((field, index) => (
                      <Badge key={index} variant="outline" className="text-blue-700 border-blue-300">
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* CSV Format Guidelines */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">CSV Format Guidelines</h3>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-3 text-sm text-gray-700">
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Use comma-separated values (CSV) format</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Include a header row with column names</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Ensure email addresses are valid and properly formatted</p>
                  </div>
                  <div className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <p>Maximum file size: 10MB</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Note about Advanced Features */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-800 mb-1">
                  Advanced Features Coming Soon
                </p>
                <p className="text-sm text-yellow-700">
                  Intelligent CSV field recommendations and Apollo/Clay enrichment filters will be available soon to help optimize your campaigns.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-6 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={onContinue}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <span>Continue to Upload CSV</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}; 