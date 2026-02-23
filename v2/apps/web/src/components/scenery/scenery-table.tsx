"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface Props {
  node: {
    id: number;
    name: string;
    type: string;
    unit: string | null;
    sceneries: Array<{
      id: number;
      name: string;
      years: unknown;
      dynamicYears: unknown;
    }>;
  };
  project: {
    id: number;
    yearFrom: number;
    yearTo: number;
  };
  sceneryNames: string[];
  years: number[];
}

export function SceneryTable({ node, project, sceneryNames, years }: Props) {
  const utils = trpc.useUtils();
  const updateScenery = trpc.scenery.update.useMutation({
    onSuccess: () => {
      utils.project.getById.invalidate({ id: project.id });
    },
  });

  const handleValueChange = (
    sceneryId: number,
    sceneryYears: Record<string, number>,
    year: number,
    value: string
  ) => {
    const numValue = parseFloat(value) || 0;
    const updatedYears = { ...sceneryYears, [String(year)]: numValue };

    updateScenery.mutate({
      id: sceneryId,
      years: updatedYears,
    });
  };

  return (
    <div className="p-4">
      <h3 className="font-semibold text-sm mb-2">{node.name}</h3>
      <p className="text-xs text-muted-foreground mb-4">
        {node.type === "VARIABLE" ? "Calculated" : "Input"} · {node.unit ?? "No unit"}
      </p>

      {node.sceneries.map((scenery) => {
        const sceneryYears = (scenery.years as Record<string, number>) ?? {};

        return (
          <div key={scenery.id} className="mb-4">
            <h4 className="text-xs font-medium text-muted-foreground uppercase mb-2">
              {scenery.name}
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left py-1 px-2 text-xs font-medium text-muted-foreground">
                      Year
                    </th>
                    <th className="text-right py-1 px-2 text-xs font-medium text-muted-foreground">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((year) => (
                    <tr key={year} className="border-t">
                      <td className="py-1 px-2 text-xs">{year}</td>
                      <td className="py-1 px-2">
                        {node.type === "CONSTANT" ? (
                          <Input
                            type="number"
                            step="any"
                            className="h-7 text-xs text-right w-28 ml-auto"
                            defaultValue={sceneryYears[String(year)] ?? 0}
                            onBlur={(e) =>
                              handleValueChange(
                                scenery.id,
                                sceneryYears,
                                year,
                                e.target.value
                              )
                            }
                          />
                        ) : (
                          <div className="text-xs text-right tabular-nums">
                            {(sceneryYears[String(year)] ?? 0).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
