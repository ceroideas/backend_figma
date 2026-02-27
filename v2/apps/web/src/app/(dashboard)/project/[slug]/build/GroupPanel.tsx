"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, staggerItem } from "@/lib/motion";
import { Plus, Pencil, Trash2, Check, X, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ztris } from "@/lib/ztris-palette";

const GROUP_COLORS = [
  ztris.teal[500],
  "#3b82f6", // blue
  "#ef4444", // red
  "#f59e0b", // amber
  "#115e59", // teal-800
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#22c55e", // green
];

interface NodeGroup {
  id: string;
  name: string;
  color: string;
  sortOrder: number;
  _count: { nodes: number };
}

interface GroupPanelProps {
  groups: NodeGroup[];
  activeGroupId: string | null;
  onSelectGroup: (id: string | null) => void;
  onCreate: (name: string, color: string) => void;
  onUpdate: (id: string, data: { name?: string; color?: string }) => void;
  onDelete: (id: string) => void;
}

export function GroupPanel({
  groups,
  activeGroupId,
  onSelectGroup,
  onCreate,
  onUpdate,
  onDelete,
}: GroupPanelProps) {
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(GROUP_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    onCreate(newName.trim(), newColor);
    setNewName("");
    setNewColor(GROUP_COLORS[0]);
    setShowNewForm(false);
  };

  const handleStartEdit = (group: NodeGroup) => {
    setEditingId(group.id);
    setEditName(group.name);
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
          <FolderOpen className="h-4 w-4 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
            Groups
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
        {/* New group form */}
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
                placeholder="Group name"
                className="h-8 text-xs mb-2"
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                autoFocus
              />
              <div className="flex items-center gap-1.5 mb-2">
                {GROUP_COLORS.map((c) => (
                  <button
                    key={c}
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
        {activeGroupId !== null && (
          <button
            onClick={() => onSelectGroup(null)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-neutral-500 hover:bg-neutral-50 transition-colors mb-1"
          >
            <div className="w-3 h-3 rounded-full border border-neutral-300 bg-white" />
            Show all nodes
          </button>
        )}

        {/* Group list */}
        <motion.div
          variants={staggerContainer()}
          initial="hidden"
          animate="visible"
          className="space-y-0.5"
        >
          {groups.map((group) => {
            const isActive = activeGroupId === group.id;
            const isEditing = editingId === group.id;

            return (
              <motion.div key={group.id} variants={staggerItem}>
                {isEditing ? (
                  <div className="flex items-center gap-1.5 px-2 py-1.5">
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-7 text-xs flex-1"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSaveEdit(group.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleSaveEdit(group.id)}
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
                  <button
                    onClick={() => onSelectGroup(isActive ? null : group.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors group ${
                      isActive
                        ? "bg-neutral-100 text-neutral-900"
                        : "hover:bg-neutral-50 text-neutral-700"
                    }`}
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: group.color }}
                    />
                    <span className="text-xs font-medium flex-1 truncate">{group.name}</span>
                    <span className="text-[10px] text-neutral-400 tabular-nums">
                      {group._count.nodes}
                    </span>

                    {/* Actions on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleStartEdit(group); }}
                        className="p-1 rounded hover:bg-neutral-200/60 transition-colors"
                      >
                        <Pencil className="h-3 w-3 text-neutral-400" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDelete(group.id); }}
                        className="p-1 rounded hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="h-3 w-3 text-red-400" />
                      </button>
                    </div>
                  </button>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {groups.length === 0 && !showNewForm && (
          <div className="py-4 text-center text-xs text-neutral-400">
            No groups yet. Create one to organize your nodes.
          </div>
        )}
      </div>
    </div>
  );
}
