"use client";

import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface MutationCardProps {
  toolName: string;
  output: Record<string, unknown>;
}

export function MutationCard({ toolName, output }: MutationCardProps) {
  const success = !!output.success;
  const error = output.error as string | undefined;

  const actionLabels: Record<string, string> = {
    create_project: "Project Created",
    define_ontologies: "Ontologies Defined",
    add_node: "Node Created",
    build_tree: "Tree Built",
    update_node: "Node Updated",
    delete_node: "Node Deleted",
    update_scenery: "Scenery Updated",
    set_formula: "Formula Set",
    refine_nodes: "Nodes Refined",
    set_scenario_values: "Scenario Updated",
  };

  const label = actionLabels[toolName] || "Operation Complete";

  if (error) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 my-2 dark:border-red-800 dark:bg-red-950/30">
        <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
        <div>
          <div className="text-sm font-medium text-red-700 dark:text-red-400">
            Failed
          </div>
          <div className="text-xs text-red-600 dark:text-red-300 mt-0.5">
            {error}
          </div>
        </div>
      </div>
    );
  }

  const details = extractDetails(toolName, output);

  return (
    <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-3 my-2 dark:border-green-800 dark:bg-green-950/30">
      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">
        <div className="text-sm font-medium text-green-700 dark:text-green-400">
          {label}
        </div>
        {details.length > 0 && (
          <div className="text-xs text-green-600 dark:text-green-300 mt-1 space-y-0.5">
            {details.map((d, i) => (
              <div key={i}>{d}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function extractDetails(
  toolName: string,
  output: Record<string, unknown>
): string[] {
  const details: string[] = [];
  const node = output.node as Record<string, unknown> | undefined;
  const deleted = output.deleted as Record<string, unknown> | undefined;
  const scenery = output.scenery as Record<string, unknown> | undefined;

  if (node) {
    if (node.name) details.push(`Name: ${node.name}`);
    if (node.type) details.push(`Type: ${node.type}`);
    if (node.id) details.push(`ID: ${node.id}`);
    if (node.formula) details.push(`Formula: ${JSON.stringify(node.formula)}`);
  }

  if (deleted) {
    details.push(`Deleted: ${deleted.name} (ID: ${deleted.id})`);
  }

  if (scenery) {
    details.push(
      `${scenery.nodeName} / ${scenery.name}: ${JSON.stringify(scenery.years)}`
    );
  }

  return details;
}
