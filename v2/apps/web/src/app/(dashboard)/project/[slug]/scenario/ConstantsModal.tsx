"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ConstantNode {
  id: string;
  name: string;
}

interface ConstantsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodes: ConstantNode[];
  search: string;
  onSearchChange: (search: string) => void;
  getBaseValue: (nodeId: string) => number;
}

export function ConstantsModal({
  open,
  onOpenChange,
  nodes,
  search,
  onSearchChange,
  getBaseValue,
}: ConstantsModalProps) {
  const filtered = nodes.filter((n) =>
    search ? n.name.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[70vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Constants</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Search constants..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="mb-3"
        />
        <div className="space-y-2">
          {filtered.map((node) => {
            const baseValue = getBaseValue(node.id);
            return (
              <div key={node.id} className="flex items-center justify-between p-2 rounded border text-sm">
                <span className="truncate mr-2">{node.name}</span>
                <span className="font-mono tabular-nums font-medium shrink-0">
                  €{baseValue.toLocaleString("de-DE", { minimumFractionDigits: 2 })}
                </span>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
