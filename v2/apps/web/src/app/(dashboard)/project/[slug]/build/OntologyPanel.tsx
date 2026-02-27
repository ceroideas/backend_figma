"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Panel } from "@xyflow/react";
import { scaleFade, staggerContainer, staggerItem } from "@/lib/motion";
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Layers,
  ChevronLeft,
  Crown,
  Eye,
  Network,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  OntologyIcon,
  OntologyIconMini,
  OntologyIconPicker,
  guessIconId,
  resolveIconId,
} from "@/components/shared/ontology-icon";

const ONTOLOGY_COLORS = [
  "#5eead4",
  "#93c5fd",
  "#fcd34d",
  "#fca5a5",
  "#c4b5fd",
  "#f9a8d4",
  "#7dd3fc",
  "#86efac",
];

interface SubsystemData {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sortOrder: number;
  behavior?: string | null;
  coreNodeId?: string | null;
  coreNode?: { id: string; name: string } | null;
  _count: { nodes: number };
}

interface OntologyPanelProps {
  subsystems: SubsystemData[];
  activeSubsystemId: string | null;
  externalDependencyCounts?: Map<string, number>;
  onSelectSubsystem: (id: string | null) => void;
  onCreate: (name: string, color: string, behavior?: string) => void;
  onUpdate: (
    id: string,
    data: { name?: string; color?: string; description?: string; behavior?: string }
  ) => void;
  onDelete: (id: string) => void;
}

export function OntologyPanel({
  subsystems,
  activeSubsystemId,
  externalDependencyCounts,
  onSelectSubsystem,
  onCreate,
  onUpdate,
  onDelete,
}: OntologyPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(ONTOLOGY_COLORS[0]);
  const [newIcon, setNewIcon] = useState("chart");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("chart");

  const handleCreate = () => {
    if (!newName.trim()) return;
    const iconId = newIcon === guessIconId(newName.trim()) ? newIcon : newIcon;
    onCreate(newName.trim(), newColor, iconId);
    setNewName("");
    setNewIcon("chart");
    setNewColor(ONTOLOGY_COLORS[(subsystems.length + 1) % ONTOLOGY_COLORS.length]);
    setShowNewForm(false);
  };

  const handleStartEdit = (sub: SubsystemData) => {
    setEditingId(sub.id);
    setEditName(sub.name);
    setEditIcon(resolveIconId(sub.behavior, sub.name));
  };

  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, { name: editName.trim(), behavior: editIcon });
    setEditingId(null);
  };

  // When name changes in create form, auto-suggest icon
  const handleNewNameChange = (name: string) => {
    setNewName(name);
    if (name.trim()) setNewIcon(guessIconId(name.trim()));
  };

  const totalNodes = subsystems.reduce((sum, s) => sum + s._count.nodes, 0);

  return (
    <Panel position="top-left" className="m-3 z-10">
      <motion.div
        variants={scaleFade}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence mode="wait">
          {collapsed ? (
            /* ── Collapsed pill ── */
            <motion.button
              key="collapsed"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={() => setCollapsed(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/90 backdrop-blur-xl border border-neutral-200/50 shadow-lg shadow-black/[0.03] hover:shadow-xl hover:bg-white transition-all group"
            >
              <Network className="h-3.5 w-3.5 text-neutral-400 group-hover:text-teal-500 transition-colors" />
              <span className="text-[11px] font-semibold text-neutral-500 tabular-nums">
                {subsystems.length}
              </span>
              {/* Colored icons preview */}
              <div className="flex -space-x-0.5">
                {subsystems.slice(0, 4).map((s) => (
                  <OntologyIconMini
                    key={s.id}
                    iconId={s.behavior}
                    name={s.name}
                    color={s.color}
                  />
                ))}
                {subsystems.length > 4 && (
                  <div className="w-4 h-4 rounded-md bg-neutral-100 border border-white flex items-center justify-center">
                    <span className="text-[6px] font-bold text-neutral-400">+{subsystems.length - 4}</span>
                  </div>
                )}
              </div>
            </motion.button>
          ) : (
            /* ── Expanded panel ── */
            <motion.div
              key="expanded"
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-neutral-200/40 shadow-xl shadow-black/[0.06] overflow-hidden"
            >
              {/* ── Header ── */}
              <div className="px-4 pt-3 pb-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-teal-50 to-teal-100/80 flex items-center justify-center">
                      <Network className="h-3 w-3 text-teal-600" />
                    </div>
                    <div>
                      <h3 className="text-[11px] font-bold text-neutral-800 uppercase tracking-wider">
                        Ontologies
                      </h3>
                      {totalNodes > 0 && (
                        <p className="text-[9px] text-neutral-400 -mt-px">
                          {totalNodes} nodes across {subsystems.length} groups
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      onClick={() => setShowNewForm(!showNewForm)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-neutral-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setCollapsed(true)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-neutral-200/60 to-transparent" />

              {/* ── Content ── */}
              <div className="px-2 py-2 max-h-[360px] overflow-y-auto scrollbar-thin">
                {/* New ontology form */}
                <AnimatePresence>
                  {showNewForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-3 mb-2 rounded-xl bg-neutral-50/80 border border-neutral-100">
                        <div className="flex items-center gap-2">
                          {/* Icon picker */}
                          <OntologyIconPicker
                            value={newIcon}
                            color={newColor}
                            onChange={setNewIcon}
                            size={12}
                          />
                          <Input
                            value={newName}
                            onChange={(e) => handleNewNameChange(e.target.value)}
                            placeholder="Ontology name..."
                            className="h-8 text-xs bg-white border-neutral-200 focus:border-teal-300 focus:ring-teal-200/50"
                            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                            autoFocus
                          />
                        </div>
                        <div className="flex items-center gap-1.5 mt-2.5">
                          {ONTOLOGY_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setNewColor(c)}
                              className="w-5 h-5 rounded-full transition-all"
                              style={{
                                backgroundColor: c,
                                boxShadow: newColor === c
                                  ? `0 0 0 2px white, 0 0 0 3.5px ${c}`
                                  : "none",
                                transform: newColor === c ? "scale(1.1)" : "scale(1)",
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex gap-1.5 mt-3">
                          <button
                            onClick={handleCreate}
                            className="flex-1 h-7 rounded-lg bg-teal-600 text-white text-[10px] font-semibold hover:bg-teal-700 transition-colors flex items-center justify-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Create
                          </button>
                          <button
                            onClick={() => setShowNewForm(false)}
                            className="h-7 px-2.5 rounded-lg text-neutral-500 text-[10px] font-medium hover:bg-neutral-100 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Show all / clear filter */}
                <AnimatePresence>
                  {activeSubsystemId !== null && (
                    <motion.button
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      onClick={() => onSelectSubsystem(null)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[11px] font-medium text-neutral-500 hover:text-neutral-700 hover:bg-neutral-50 transition-colors mb-1 group"
                    >
                      <Eye className="h-3 w-3 text-neutral-400 group-hover:text-neutral-500" />
                      Show all nodes
                    </motion.button>
                  )}
                </AnimatePresence>

                {/* ── Ontology list ── */}
                <motion.div
                  variants={staggerContainer()}
                  initial="hidden"
                  animate="visible"
                  className="space-y-1"
                >
                  {subsystems.map((sub) => {
                    const isActive = activeSubsystemId === sub.id;
                    const isEditing = editingId === sub.id;
                    const extDeps = externalDependencyCounts?.get(sub.id) ?? 0;

                    return (
                      <motion.div key={sub.id} variants={staggerItem}>
                        {isEditing ? (
                          /* ── Edit mode with icon picker ── */
                          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-neutral-50">
                            <OntologyIconPicker
                              value={editIcon}
                              color={sub.color}
                              onChange={setEditIcon}
                              size={11}
                            />
                            <Input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="h-7 text-[11px] flex-1 bg-white"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") handleSaveEdit(sub.id);
                                if (e.key === "Escape") setEditingId(null);
                              }}
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEdit(sub.id)}
                              className="w-6 h-6 rounded-md flex items-center justify-center text-teal-600 hover:bg-teal-50 transition-colors"
                            >
                              <Check className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="w-6 h-6 rounded-md flex items-center justify-center text-neutral-400 hover:bg-neutral-100 transition-colors"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          /* ── Ontology card ── */
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              onSelectSubsystem(isActive ? null : sub.id)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                onSelectSubsystem(isActive ? null : sub.id);
                              }
                            }}
                            className={`
                              relative w-full rounded-xl text-left transition-all cursor-pointer group overflow-hidden
                              ${isActive
                                ? "shadow-sm ring-1 ring-neutral-200/60"
                                : "hover:bg-neutral-50/80"
                              }
                            `}
                            style={{
                              backgroundColor: isActive ? `${sub.color}12` : undefined,
                            }}
                          >
                            {/* Active indicator bar */}
                            {isActive && (
                              <motion.div
                                layoutId="ontology-active-bar"
                                className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full"
                                style={{ backgroundColor: sub.color }}
                                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                              />
                            )}

                            <div className="flex items-start gap-2.5 px-3 py-2.5">
                              {/* Ontology icon (from stored behavior or auto-guessed) */}
                              <div className="relative mt-0.5 shrink-0">
                                <OntologyIcon
                                  iconId={sub.behavior}
                                  name={sub.name}
                                  color={sub.color}
                                  size={11}
                                  active={isActive}
                                />
                              </div>

                              {/* Content */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[12px] font-semibold text-neutral-800 truncate">
                                    {sub.name}
                                  </span>
                                  {/* Node count badge */}
                                  <span
                                    className="inline-flex items-center justify-center min-w-[18px] h-[16px] rounded-full px-1 text-[9px] font-bold tabular-nums"
                                    style={{
                                      backgroundColor: isActive ? `${sub.color}15` : "#f5f5f5",
                                      color: isActive ? sub.color : "#a3a3a3",
                                    }}
                                  >
                                    {sub._count.nodes}
                                  </span>
                                  {extDeps > 0 && (
                                    <span className="text-[9px] text-neutral-300 font-medium">
                                      +{extDeps}
                                    </span>
                                  )}
                                </div>

                                {/* Core node badge */}
                                {sub.coreNode && (
                                  <div className="flex items-center gap-1 mt-1.5">
                                    <Crown className="h-2.5 w-2.5 text-amber-500" />
                                    <span className="text-[9px] text-neutral-500 font-medium truncate">
                                      {sub.coreNode.name}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Hover actions */}
                              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStartEdit(sub);
                                  }}
                                  className="w-5 h-5 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
                                >
                                  <Pencil className="h-2.5 w-2.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(sub.id);
                                  }}
                                  className="w-5 h-5 rounded-md flex items-center justify-center text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="h-2.5 w-2.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </motion.div>

                {/* Empty state */}
                {subsystems.length === 0 && !showNewForm && (
                  <div className="py-6 text-center">
                    <div className="w-10 h-10 rounded-xl bg-neutral-50 flex items-center justify-center mx-auto mb-2.5">
                      <Layers className="h-4 w-4 text-neutral-300" />
                    </div>
                    <p className="text-[11px] text-neutral-400 leading-snug max-w-[160px] mx-auto">
                      No ontologies yet. The AI will create them when building a model.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Panel>
  );
}
