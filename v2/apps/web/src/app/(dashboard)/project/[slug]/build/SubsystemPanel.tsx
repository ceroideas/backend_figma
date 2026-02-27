"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import { Plus, Pencil, Trash2, Check, X, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ztris } from "@/lib/ztris-palette";

const SUBSYSTEM_COLORS = [
  ztris.teal[500],
  "#3b82f6", // blue
  "#ef4444", // red
  "#f59e0b", // amber
  "#115e59", // teal-800
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#22c55e", // green
];

interface SubsystemData {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sortOrder: number;
  _count: { nodes: number };
}

interface SubsystemPanelProps {
  subsystems: SubsystemData[];
  activeSubsystemId: string | null;
  externalDependencyCounts?: Map<string, number>;
  onSelectSubsystem: (id: string | null) => void;
  onCreate: (name: string, color: string) => void;
  onUpdate: (id: string, data: { name?: string; color?: string; description?: string }) => void;
  onDelete: (id: string) => void;
}

export function SubsystemPanel({
  subsystems,
  activeSubsystemId,
  externalDependencyCounts,
  onSelectSubsystem,
  onCreate,
  onUpdate,
  onDelete,
}: SubsystemPanelProps) {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(SUBSYSTEM_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    onCreate(newName.trim(), newColor);
    setNewName("");
    setNewColor(SUBSYSTEM_COLORS[0]);
    setShowNewForm(false);
  };

  const handleStartEdit = (sub: SubsystemData) => {
    setEditingId(sub.id);
    setEditName(sub.name);
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, { name: editName.trim() });
    setEditingId(null);
  };

  return (
    <div className="rounded-2xl border border-neutral-200/60 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Subsystems
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={() => setShowNewForm(!showNewForm)}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          New
        </Button>
      </div>

      <div className="p-2">
        {/* New subsystem form */}
        <AnimatePresence>
          {showNewForm && (
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="p-3 mb-2 rounded-xl border border-neutral-200/60 bg-neutral-50/50"
            >
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Subsystem name"
                className="h-8 text-xs mb-2"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                autoFocus
              />
              <div className="flex items-center gap-1.5 mb-2">
                {SUBSYSTEM_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-5 h-5 rounded-full transition-all ${
                      newColor === c ? "ring-2 ring-offset-1 ring-neutral-900/30 scale-110" : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" className="h-7 text-xs flex-1" onClick={handleCreate}>
                  <Check className="h-3 w-3 mr-1" />
                  Create
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setShowNewForm(false)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Show all / clear filter */}
        {activeSubsystemId !== null && (
          <button
            onClick={() => onSelectSubsystem(null)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-neutral-500 hover:bg-neutral-50 transition-colors mb-1"
          >
            <div className="w-3 h-3 rounded-full border border-neutral-300 bg-white" />
            Show all nodes
          </button>
        )}

        {/* Subsystem list */}
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          animate="visible"
          className="space-y-0.5"
        >
          {subsystems.map((sub) => {
            const isActive = activeSubsystemId === sub.id;
            const isEditing = editingId === sub.id;

            return (
              <motion.div key={sub.id} variants={staggerItem}>
                {isEditing ? (
                  <div className="flex items-center gap-1.5 px-2 py-1.5">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-7 text-xs flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveEdit(sub.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleSaveEdit(sub.id)}
                    >
                      <Check className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectSubsystem(isActive ? null : sub.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectSubsystem(isActive ? null : sub.id);
                      }
                    }}
                    className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer group ${
                      isActive
                        ? "bg-neutral-100 text-neutral-900"
                        : "hover:bg-neutral-50 text-neutral-700"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0 mt-0.5"
                      style={{ backgroundColor: sub.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium truncate">{sub.name}</span>
                        <span className="text-[10px] text-neutral-400 tabular-nums shrink-0">
                          {sub._count.nodes}
                          {(externalDependencyCounts?.get(sub.id) ?? 0) > 0 && (
                            <span className="text-neutral-300 ml-0.5">
                              +{externalDependencyCounts!.get(sub.id)} ext
                            </span>
                          )}
                        </span>
                      </div>
                      {sub.description && (
                        <p className="text-[10px] text-neutral-400 leading-tight mt-0.5 line-clamp-2">
                          {sub.description}
                        </p>
                      )}
                    </div>

                    {/* Actions on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5 shrink-0">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => { e.stopPropagation(); handleStartEdit(sub); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); handleStartEdit(sub); } }}
                        className="p-1 rounded hover:bg-neutral-200/60 transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3 w-3 text-neutral-400" />
                      </span>
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => { e.stopPropagation(); onDelete(sub.id); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); onDelete(sub.id); } }}
                        className="p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3 text-red-400" />
                      </span>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {subsystems.length === 0 && !showNewForm && (
          <div className="py-4 text-center text-xs text-neutral-400">
            No subsystems yet. The AI will create them when building a model.
          </div>
        )}
      </div>
    </div>
  );
}
