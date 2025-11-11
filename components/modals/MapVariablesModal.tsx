"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";

interface MapVariablesModalProps {
  variables: string[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (mappedVariables: Record<string, string>) => void;
}

export const MapVariablesModal = ({
  variables,
  isOpen,
  onClose,
  onSave,
}: MapVariablesModalProps) => {
  const [mappedVariables, setMappedVariables] = useState<Record<string, string>>(
    {}
  );

  // Debug log when modal opens
  useEffect(() => {
    if (isOpen) {
      console.log('🎯 MapVariablesModal opened with variables:', variables);
    }
  }, [isOpen, variables]);

  const handleSave = () => {
    console.log('💾 Saving mapped variables:', mappedVariables);
    onSave(mappedVariables);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Map Variables to Test Values</DialogTitle>
          <DialogDescription>
            Provide test values for the variables used in your prompts to simulate a real conversation.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 mt-4">
          {variables.length === 0 ? (
            <p className="text-sm text-gray-500">No variables found in prompts.</p>
          ) : (
            variables.map((variable) => (
              <div key={variable} className="flex flex-col gap-2">
                <Label htmlFor={variable} className="font-medium">
                  {variable}
                </Label>
                <Input
                  id={variable}
                  placeholder={`Enter value for ${variable}`}
                  value={mappedVariables[variable] || ""}
                  onChange={(e) =>
                    setMappedVariables({
                      ...mappedVariables,
                      [variable]: e.target.value,
                    })
                  }
                />
              </div>
            ))
          )}
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700"
            >
              Start Chat
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
