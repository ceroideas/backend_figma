"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export interface InformationItem {
  nodeId: number;
  name: string;
  value: number;
  isActive: boolean;
  tier: number;
}

interface InformationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: InformationItem[];
  baseValue: number;
  onSave: (selectedNodeIds: number[]) => void;
}

export function InformationModal({
  open,
  onOpenChange,
  items,
  baseValue,
  onSave,
}: InformationModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeIds, setActiveIds] = useState<Set<number>>(() =>
    new Set(items.filter((i) => i.isActive).map((i) => i.nodeId))
  );

  // Sync active state when items change
  const syncedActiveIds = useMemo(() => {
    const set = new Set<number>();
    items.forEach((i) => {
      if (i.isActive) set.add(i.nodeId);
    });
    return set;
  }, [items]);

  // Use synced state on open
  useMemo(() => {
    if (open) {
      setActiveIds(syncedActiveIds);
      setSearchTerm("");
    }
  }, [open, syncedActiveIds]);

  const filteredItems = useMemo(
    () =>
      items.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [items, searchTerm]
  );

  const toggleActive = (nodeId: number) => {
    setActiveIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const deleteAll = () => {
    setActiveIds(new Set());
  };

  const handleSave = () => {
    onSave([...activeIds]);
    onOpenChange(false);
  };

  const formatMonto = (value: number): string => {
    const num = Number(value);
    if (isNaN(num)) return "0.00";
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getRoundedPercentage = (value: number, total: number): number => {
    const result = Math.round((value / total) * 100);
    return isNaN(result) ? 0 : result;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Information</DialogTitle>
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search..."
              className="pl-9"
            />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-2 py-2">
          {filteredItems.map((item) => {
            const isActive = activeIds.has(item.nodeId);
            const pct = getRoundedPercentage(item.value, baseValue);
            return (
              <div
                key={item.nodeId}
                onClick={() => toggleActive(item.nodeId)}
                className={cn(
                  "cursor-pointer rounded-md border p-3 transition-colors",
                  isActive
                    ? "border-primary bg-accent"
                    : "border-border hover:bg-accent/50"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm">{formatMonto(item.value)}</span>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      pct > 0 ? "text-green-600" : pct < 0 ? "text-red-600" : ""
                    )}
                  >
                    ({pct}%)
                  </span>
                </div>
                <p className="text-sm font-bold mt-1">{item.name}</p>
              </div>
            );
          })}
        </div>

        <DialogFooter className="flex gap-2 sm:gap-2">
          <Button variant="outline" onClick={deleteAll} className="flex-1">
            Deselect all
          </Button>
          <Button onClick={handleSave} className="flex-1">
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
