"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc-client";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";
import {
  Database,
  Table2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 50;

export default function DatabaseExplorerPage() {
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const { data: tables, isLoading: tablesLoading } =
    trpc.admin.listTables.useQuery();

  const { data: tableData, isLoading: dataLoading } =
    trpc.admin.queryTable.useQuery(
      { table: selectedTable!, limit: PAGE_SIZE, offset: page * PAGE_SIZE },
      { enabled: !!selectedTable }
    );

  const totalPages = tableData
    ? Math.ceil(tableData.totalCount / PAGE_SIZE)
    : 0;

  const handleSelectTable = (name: string) => {
    setSelectedTable(name);
    setPage(0);
  };

  const formatCellValue = (value: unknown): string => {
    if (value === null || value === undefined) return "NULL";
    if (typeof value === "object") {
      try {
        const json = JSON.stringify(value);
        return json.length > 120 ? json.slice(0, 120) + "..." : json;
      } catch {
        return String(value);
      }
    }
    const str = String(value);
    return str.length > 120 ? str.slice(0, 120) + "..." : str;
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Database Explorer" />

      <div className="flex flex-1 overflow-hidden">
        {/* Table list sidebar */}
        <div className="w-64 border-r bg-muted/30 overflow-auto flex-shrink-0">
          <div className="p-3 border-b">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Database className="h-4 w-4" />
              Tables
            </div>
          </div>
          {tablesLoading ? (
            <div className="p-4 text-sm text-muted-foreground">Loading...</div>
          ) : (
            <div className="p-1">
              {tables?.map((t) => (
                <button
                  key={t.name}
                  onClick={() => handleSelectTable(t.name)}
                  className={cn(
                    "flex items-center justify-between w-full rounded-md px-3 py-2 text-sm transition-colors",
                    selectedTable === t.name
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Table2 className="h-3.5 w-3.5" />
                    {t.name}
                  </span>
                  <span className="text-xs bg-muted px-1.5 py-0.5 rounded-full">
                    {t.rowCount}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Data panel */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {!selectedTable ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Database className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Select a table to explore its data</p>
              </div>
            </div>
          ) : (
            <>
              {/* Table header */}
              <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/20">
                <div className="text-sm font-medium">
                  {selectedTable}
                  {tableData && (
                    <span className="text-muted-foreground ml-2">
                      ({tableData.totalCount} rows)
                    </span>
                  )}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={page === 0}
                      onClick={() => setPage(0)}
                    >
                      <ChevronsLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <span className="text-xs text-muted-foreground px-2">
                      {page + 1} / {totalPages}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={page >= totalPages - 1}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages - 1, p + 1))
                      }
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      disabled={page >= totalPages - 1}
                      onClick={() => setPage(totalPages - 1)}
                    >
                      <ChevronsRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Data table */}
              <div className="flex-1 overflow-auto">
                {dataLoading ? (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    Loading data...
                  </div>
                ) : tableData && tableData.rows.length > 0 ? (
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-muted/80 backdrop-blur-sm">
                      <tr>
                        {tableData.columns.map((col) => (
                          <th
                            key={col.name}
                            className="text-left px-3 py-2 font-semibold text-muted-foreground uppercase tracking-wider border-b whitespace-nowrap"
                          >
                            <div>{col.name}</div>
                            <div className="font-normal text-[10px] opacity-60">
                              {col.type}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.rows.map((row, i) => (
                        <tr
                          key={i}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          {tableData.columns.map((col) => (
                            <td
                              key={col.name}
                              className="px-3 py-1.5 border-b border-border/40 whitespace-nowrap max-w-[300px] truncate"
                              title={String(row[col.name] ?? "")}
                            >
                              {row[col.name] === null ? (
                                <span className="text-muted-foreground/50 italic">
                                  NULL
                                </span>
                              ) : (
                                formatCellValue(row[col.name])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-8 text-center text-sm text-muted-foreground">
                    No rows found
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
