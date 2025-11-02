"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";
import { useState } from "react";

interface AddVariableModalProps {
  variables: string[];
  onSave: (variables: string[]) => void;
  children: React.ReactNode;
}

export const AddVariableModal = ({
  variables,
  onSave,
  children,
}: AddVariableModalProps) => {
  const [localVariables, setLocalVariables] = useState(variables);
  const [newVariable, setNewVariable] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleAddVariable = () => {
    if (newVariable && !localVariables.includes(newVariable)) {
      setLocalVariables([...localVariables, newVariable]);
      setNewVariable("");
    }
  };

  const handleRemoveVariable = (variable: string) => {
    setLocalVariables(localVariables.filter((v) => v !== variable));
  };

  const handleSave = () => {
    onSave(localVariables);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Variables</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            <Input
              value={newVariable}
              onChange={(e) => setNewVariable(e.target.value)}
              placeholder="Enter variable name"
            />
            <Button onClick={handleAddVariable}>Add</Button>
          </div>
          <div className="flex flex-col gap-2">
            {localVariables.map((variable) => (
              <div
                key={variable}
                className="flex items-center justify-between gap-2 rounded-md bg-gray-100 p-2"
              >
                <span>{variable}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveVariable(variable)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
