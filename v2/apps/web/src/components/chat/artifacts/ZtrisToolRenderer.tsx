"use client";

import { ToolRenderer as VisxToolRenderer } from "@/visx/chat/ToolRenderer";
import { NodeTreeMini } from "./NodeTreeMini";
import { MutationCard } from "./MutationCard";
import { SimulationHistogram } from "./SimulationHistogram";
import { trpc } from "@/lib/trpc-client";
import { useEffect, useRef } from "react";

const ZTRIS_TOOLS = new Set([
  "create_project",
  "define_ontologies",
  "list_nodes",
  "add_node",
  "build_tree",
  "update_node",
  "delete_node",
  "update_scenery",
  "set_formula",
  "refine_nodes",
  "set_scenario_values",
  "run_simulation",
  "query_project_db",
]);

const MUTATION_TOOLS = new Set([
  "create_project",
  "define_ontologies",
  "add_node",
  "build_tree",
  "update_node",
  "delete_node",
  "update_scenery",
  "set_formula",
  "refine_nodes",
  "set_scenario_values",
]);

interface ZtrisToolRendererProps {
  toolName: string;
  toolCallId: string;
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error';
  input: Record<string, unknown>;
  output?: unknown;
  width?: number;
  siblingParts?: any[];
  partIndex?: number;
}

export function ZtrisToolRenderer(props: ZtrisToolRendererProps) {
  const { toolName, state, input, output } = props;
  const utils = trpc.useUtils();
  const invalidatedRef = useRef<string | null>(null);

  // Invalidate tRPC cache when a mutation tool succeeds
  useEffect(() => {
    if (
      state !== "output-available" ||
      !MUTATION_TOOLS.has(toolName) ||
      !output
    )
      return;

    const out = output as Record<string, unknown>;
    if (!out.success) return;

    // Derive projectId from the tool input or output
    const projectId =
      (input.projectId as string) ||
      (out.projectId as string | undefined) ||
      ((out.project as any)?.id as string | undefined);

    const key = `${toolName}-${props.toolCallId}`;
    if (invalidatedRef.current === key) return;
    invalidatedRef.current = key;

    // Invalidate all project + subsystem queries so the build page updates
    if (projectId) {
      utils.project.getById.invalidate({ id: projectId });
      utils.subsystem.list.invalidate({ projectId });
    }
    // Broad invalidations to catch slug-based queries
    utils.project.getBySlug.invalidate();
    utils.project.list.invalidate();
  }, [state, toolName, output, input, utils, props.toolCallId]);

  // Not a ztris tool — delegate to visx renderer
  if (!ZTRIS_TOOLS.has(toolName)) {
    return <VisxToolRenderer {...(props as any)} />;
  }

  // Loading state
  if (state !== "output-available") {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground py-2 my-1">
        <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
        {toolName === "run_simulation" ? "Running simulation..." : "Processing..."}
      </div>
    );
  }

  if (!output) return null;
  const out = output as Record<string, unknown>;

  // Render based on tool type
  switch (toolName) {
    case "list_nodes":
      return (
        <NodeTreeMini
          nodes={(out.nodes as any[]) || []}
          projectName={(out.project as any)?.name}
        />
      );

    case "create_project":
    case "add_node":
    case "update_node":
    case "delete_node":
    case "update_scenery":
    case "set_formula":
      return <MutationCard toolName={toolName} output={out} />;

    case "define_ontologies":
      return (
        <MutationCard
          toolName={toolName}
          output={{
            ...out,
            summary: `Defined ${(out.ontologyCount as number) || 0} ontologies`,
          }}
        />
      );

    case "build_tree":
      return (
        <MutationCard
          toolName={toolName}
          output={{
            ...out,
            summary: `Created ${(out.nodeCount as number) || 0} nodes`,
          }}
        />
      );

    case "refine_nodes":
      return (
        <MutationCard
          toolName={toolName}
          output={{
            ...out,
            summary: `Refined ${(out.refinedCount as number) || 0} nodes`,
          }}
        />
      );

    case "set_scenario_values":
      return (
        <MutationCard
          toolName={toolName}
          output={{
            ...out,
            summary: `Updated ${(out.updatedCount as number) || 0} nodes for "${(out.sceneryName as string) || "scenario"}"`,
          }}
        />
      );

    case "run_simulation":
      if (out.error) {
        return <MutationCard toolName={toolName} output={out} />;
      }
      return <SimulationHistogram output={out as any} />;

    case "query_project_db": {
      if (out.error) {
        return <MutationCard toolName={toolName} output={out} />;
      }
      const rows = (out.rows as Record<string, unknown>[]) || [];
      if (rows.length === 0) {
        return (
          <div className="text-xs text-muted-foreground italic my-2">
            No rows returned.
          </div>
        );
      }
      const columns = Object.keys(rows[0]);
      return (
        <div className="my-2 rounded-lg border bg-card overflow-auto max-h-[300px]">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-muted/80">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col}
                    className="text-left px-2 py-1.5 font-semibold text-muted-foreground border-b whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-muted/30">
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="px-2 py-1 border-b border-border/40 whitespace-nowrap max-w-[200px] truncate"
                    >
                      {row[col] === null ? (
                        <span className="text-muted-foreground/50 italic">
                          NULL
                        </span>
                      ) : typeof row[col] === "object" ? (
                        JSON.stringify(row[col]).slice(0, 80)
                      ) : (
                        String(row[col])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {out.truncated ? (
            <div className="text-[10px] text-muted-foreground text-center py-1 border-t">
              Showing first 100 rows
            </div>
          ) : null}
        </div>
      );
    }

    default:
      return <VisxToolRenderer {...(props as any)} />;
  }
}
