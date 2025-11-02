"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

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

  const handleSave = () => {
    onSave(mappedVariables);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Map Variables</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {variables.map((variable) => (
            <div key={variable} className="flex flex-col gap-2">
              <Label htmlFor={variable}>{variable}</Label>
              <Input
                id={variable}
                value={mappedVariables[variable] || ""}
                onChange={(e) =>
                  setMappedVariables({
                    ...mappedVariables,
                    [variable]: e.target.value,
                  })
                }
              />
            </div>
          ))}
          <Button onClick={handleSave}>Start Chat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
