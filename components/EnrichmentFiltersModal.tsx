'use client';

import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Building2, 
  Users, 
  Code, 
  Calendar, 
  Database, 
  ArrowRight,
  CheckCircle,
  Info
} from 'lucide-react';
import { CsvRecommendations } from '@/features/icp';

interface EnrichmentFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  recommendations: CsvRecommendations;
  isLoading?: boolean;
}

export const EnrichmentFiltersModal: React.FC<EnrichmentFiltersModalProps> = ({
  isOpen,
  onClose,
  onContinue,
  recommendations,
  isLoading = false
}) => {
  const renderFilterSection = (
    title: string,
    filters: string[],
    icon: React.ReactNode,
    color: string
  ) => (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg ${color}`}>
            {icon}
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {filters?.map((filter, index) => (
            <Badge key={index} variant="secondary" className="text-sm">
              {filter}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Enrichment Filters & CSV Recommendations
          </DialogTitle>
          <p className="text-gray-600 mt-2">
            Based on your ICP analysis, here are the recommended filters and CSV fields for your campaign.
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Apollo Filters Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Building2 className="h-5 w-5 mr-2 text-blue-600" />
              Apollo Filters
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {renderFilterSection(
                "Company Filters",
                recommendations.apolloFilters.company,
                <Building2 className="h-4 w-4 text-white" />,
                "bg-blue-500"
              )}
              {renderFilterSection(
                "Contact Filters",
                recommendations.apolloFilters.contact,
                <Users className="h-4 w-4 text-white" />,
                "bg-green-500"
              )}
              {renderFilterSection(
                "Technology Filters",
                recommendations.apolloFilters.technology,
                <Code className="h-4 w-4 text-white" />,
                "bg-purple-500"
              )}
              {renderFilterSection(
                "Event Filters",
                recommendations.apolloFilters.events,
                <Calendar className="h-4 w-4 text-white" />,
                "bg-orange-500"
              )}
            </div>
          </div>

          <Separator />

          {/* Clay Enrichment Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Database className="h-5 w-5 mr-2 text-green-600" />
              Clay Enrichment
            </h3>
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2">
                  {recommendations.clayEnrichment.map((enrichment, index) => (
                    <Badge key={index} variant="outline" className="text-sm border-green-200 text-green-700">
                      {enrichment}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Required CSV Fields Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-emerald-600" />
              Required CSV Fields *
            </h3>
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-emerald-800 mb-2">
                    Your CSV file must include these fields (marked with *):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recommendations.csvFields.required.map((field, index) => (
                      <Badge key={index} variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200">
                        {field} *
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommended CSV Fields Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Info className="h-5 w-5 mr-2 text-blue-600" />
              Recommended CSV Fields
            </h3>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-800 mb-2">
                    These fields are recommended for better targeting and enrichment:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recommendations.csvFields.recommended.map((field, index) => (
                      <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200">
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lead Scoring Criteria Section */}
          {recommendations.leadScoringCriteria && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-purple-600" />
                  Lead Scoring Criteria
                </h3>
                <div className="space-y-3">
                  <Card className="border-l-4 border-l-purple-500">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-purple-700">Tier 1 - High Priority</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{recommendations.leadScoringCriteria.tier1}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-blue-700">Tier 2 - Medium Priority</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{recommendations.leadScoringCriteria.tier2}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-l-4 border-l-gray-500">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm text-gray-700">Tier 3 - Low Priority</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{recommendations.leadScoringCriteria.tier3}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          )}

          {/* Reasoning Section */}
          {recommendations.reasoning && (
            <>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Analysis Reasoning</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {recommendations.reasoning}
                  </p>
                </div>
              </div>
            </>
          )}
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