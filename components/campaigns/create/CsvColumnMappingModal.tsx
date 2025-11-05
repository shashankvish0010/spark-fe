import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

interface CsvColumnMappingModalProps {
  isOpen: boolean;
  onClose: () => void;
  requiredColumns: { key: string; label: string }[];
  csvHeaders: string[];
  existingMapping: Record<string, string>;
  onProceed: (mapping: Record<string, string>) => void;
}

export function CsvColumnMappingModal({
  isOpen,
  onClose,
  requiredColumns,
  csvHeaders,
  existingMapping,
  onProceed,
}: CsvColumnMappingModalProps) {
  const [currentMapping, setCurrentMapping] = useState<Record<string, string>>(existingMapping);

  useEffect(() => {
    setCurrentMapping(existingMapping);
  }, [existingMapping]);

  const handleMappingChange = (key: string, value: string) => {
    setCurrentMapping((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleConfirmMapping = () => {
    const allMapped = requiredColumns.every(
      (col) => currentMapping[col.key] && currentMapping[col.key].trim() !== ""
    );

    if (!allMapped) {
      toast.error("Please map all required columns.");
      return;
    }
    onProceed(currentMapping);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Map CSV Columns</DialogTitle>
          <DialogDescription>
            Your CSV is missing some required columns. Please map them to your existing CSV headers.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {requiredColumns.map((col) => (
            <div key={col.key} className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor={col.key} className="text-right">
                {col.label}
              </Label>
              <Select
                value={currentMapping[col.key] || ""}
                onValueChange={(value) => handleMappingChange(col.key, value)}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={`Select column for ${col.label}`} />
                </SelectTrigger>
                <SelectContent>
                  {csvHeaders.map((header) => (
                    <SelectItem key={header} value={header}>
                      {header}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleConfirmMapping}>Confirm Mapping</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
