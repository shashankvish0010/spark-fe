"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface VariableMappingProps {
  variables: string[]
  csvHeaders: string[]
  mapping: Record<string, string>
  onMappingChange: (variable: string, value: string) => void
}

export function VariableMapping({ variables, csvHeaders, mapping, onMappingChange }: VariableMappingProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Map Offer Variables</CardTitle>
        <CardDescription>
          Map the variables from your selected offer's prompts to the columns in your uploaded CSV.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {variables.map(variable => (
            <div key={variable} className="grid grid-cols-2 gap-4 items-center">
              <Label>{variable}</Label>
              <Select
                value={mapping[variable] || ''}
                onValueChange={(value) => onMappingChange(variable, value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select CSV column" />
                </SelectTrigger>
                <SelectContent>
                  {csvHeaders.map(header => (
                    <SelectItem key={header} value={header}>{header}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
