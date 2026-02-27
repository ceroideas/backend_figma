
       COMPREHENSIVE ZTRIS SIMULATION AND MODELING SYSTEM ANALYSIS

       Based on my exploration of the codebase, here is a detailed technical report on the complete
       simulation and modeling system:

       ---
       1. SIMULATION ENGINE (packages/shared/src/simulation/engine.ts)

       Purpose: Monte Carlo simulation engine for financial modeling

       Data Flow:
       - Inputs:
         - SimulationConfig: { projectId, steps, activeNodeIds[], sceneryName, year }
         - nodes: NodeWithSceneries[] - full project tree
         - project: ProjectData - year range, scenario names, growth %
         - onProgress? callback for SSE streaming
       - Execution (100+ iterations):
         a. Build nodeMap (O(1) lookups)
         b. Find tier-0 node (always exists, top of tree)
         c. Per iteration:
             - Evaluate tier-0 formula token-by-token
           - For each CONSTANT: sample from distribution if active, else use unit value
           - For each VARIABLE: recursively evaluate its formula
           - Join parts as math expression → evaluateExpression
           - Track node values in csvRow
           - Collect result in samples[]
         d. Progress updates every 100 iterations
         e. Compute percentiles [0, 10, 20, ..., 100]
       - Outputs:
       {
         samples: number[],           // raw iteration results
         csvData: CsvDataRow[],       // flat records: {_iteration, node1, node2, ..., _result}
         percentiles: Record<string, number>,  // {0, 10, 20, ...}
         executionTime: number        // seconds
       }

       Key Logic:
       - evaluateFormulaWithSamples(): Handles CONSTANT vs VARIABLE node types
         - CONSTANT inactive → use unit directly (e.g., "0" if null)
         - CONSTANT active → sample distribution (wraps in parens)
         - VARIABLE → recursive call (tracks visited set for cycle protection)
       - Operators (string tokens) passed through as-is
       - Expression string joined then evaluated with mathjs

       Limitations/Missing:
       - No intermediate node caching between iterations (recalculates VARIABLE ancestors each iteration)
       - No native support for multiple Monte Carlo runs (would need external orchestration)
       - No variance analysis or confidence intervals
       - NaN handling only warns, doesn't prevent bad results

       ---
       2. SIMULATION TYPES (packages/shared/src/simulation/types.ts)

       SimulationConfig {
         projectId: number,
         steps: number,                    // iterations (100-100,000)
         activeNodeIds: number[],          // CONSTANT nodes to sample
         sceneryName: string,              // active scenario
         year: string                      // base year for calculations
       }

       SimulationResult {
         samples: number[],                // raw values
         csvData: CsvDataRow[],            // per-iteration breakdown
         percentiles: Record<string, number>, // p0-p100 by 10s
         executionTime: number             // wall-clock seconds
       }

       SimulationProgress {
         progress: number,                 // 0-100
         total: number,
         status: "running" | "completed" | "failed",
         error?: string
       }

       ---
       3. SIMULATION tRPC ROUTER (packages/trpc/src/routers/simulation.ts)

       Endpoints:
       ┌─────────┬──────────┬────────────────────────────────────────────────────────────────────┐
       │ Method  │  Route   │                              Purpose                               │
       ├─────────┼──────────┼────────────────────────────────────────────────────────────────────┤
       │ list    │ query    │ Fetch all simulations for a project (no samples, just metadata)    │
       ├─────────┼──────────┼────────────────────────────────────────────────────────────────────┤
       │ getById │ query    │ Fetch one simulation (includes samples, csvData, operationData)    │
       ├─────────┼──────────┼────────────────────────────────────────────────────────────────────┤
       │ create  │ mutation │ Create new simulation, store base64 chart image                    │
       ├─────────┼──────────┼────────────────────────────────────────────────────────────────────┤
       │ update  │ mutation │ Update name/description/color/nodes/samples; recompute percentiles │
       ├─────────┼──────────┼────────────────────────────────────────────────────────────────────┤
       │ delete  │ mutation │ Hard delete simulation record                                      │
       └─────────┴──────────┴────────────────────────────────────────────────────────────────────┘
       Data Persistence:
       - Stores: name, description, steps, color, nodes (JSON), samples (JSON), csvData (JSON), chartImage
       (base64), operationData (JSON array of percentiles), executionTime
       - Computed on update: operationData = simulationChart(samples) (11-point percentiles)
       - Chart image stored as base64 string (no file system)

       What's Missing:
       - No async job tracking (simulations are synchronous on client)
       - No progress streaming (for large step counts, would freeze UI)
       - No filtering/sorting options
       - No simulation comparisons stored
       - No rollback/versioning

       ---
       4. SIMULATION WORKER (packages/worker/src/processors/simulation.processor.ts)

       Purpose: BullMQ background worker for async Monte Carlo

       Job Data:
       {
         simulationId: number,
         projectId: number,
         steps: number,
         nodeIds: number[],
         sceneryName: string,
         year: string
       }

       Execution Flow:
       1. Set status → "running"
       2. Load project + nodes from DB (only active nodes, status=1)
       3. Convert to typed data (typedNodes, toProjectData)
       4. Run simulation with progress callback
       5. Fire-and-forget DB updates every 10% via Prisma
       6. On success: save samples, csvData, operationData, executionTime, progress=100, status="completed"
       7. On error: set progress=0, status="failed"

       Key Details:
       - Progress updates are fire-and-forget (don't await)
       - No transaction wrapping (could have partial data if crash)
       - Returns percentiles only (not samples)

       What's Missing:
       - No retry logic
       - No rate limiting
       - No job cancellation
       - No timeout enforcement
       - No notification on completion

       ---
       5. SIMULATE PAGE (apps/web/src/app/(dashboard)/project/[id]/simulate/page.tsx)

       Purpose: Interactive Monte Carlo runner with visualization + results storage

       State:
       - Form: name, description, steps (1000), selectedColor, activeNodeIds, isRunning
       - Results: { percentiles, samples, csvData }
       - Edit mode: editSimulationId, editMode
       - UI: chartImage (base64), deleteId, explorerOpen

       Data Flow:

       User Config
         ↓
       [Run Button] → handleRun()
         ↓
       runSimulation() [client-side, @ztris/shared]
         ↓
       { samples, csvData, percentiles, executionTime }
         ↓
       setResults() → triggers chart + histogram renders
         ↓
       captureChartImage() [html-to-image] → base64
         ↓
       create/update mutation → persist to DB
         ↓
       Display in Past Simulations grid

       Key Components:
       - SimulationConfigPanel: Form inputs + CONSTANT node checkboxes
       - HistogramChart: SVG histogram with Q1/median/Q3 quartile lines
       - XlChart (Visx): Bar chart of 11-point percentiles
       - NodeValuesModal: Table showing per-node per-iteration values
       - Percentile table below chart

       Computed Stats:
       - Mean, median, std dev, min/max, p5/p95 (from raw samples)
       - 30-bin histogram (sqrt(n) bins)
       - 11 percentile bars

       Auto-select Logic:
       - On first visit: auto-loads first simulation from list
       - Prevents empty state UX

       Chart Capture:
       - Waits 300ms for React to paint
       - Uses html-to-image (PNG, 70% quality)
       - Stores as base64 in DB

       CSV Export:
       - Uses semicolon separator (de-DE locale)
       - Headers: "Valores; node1; node2; ..."
       - Format: 2 decimal places

       Limitations:
       - Client-side simulation blocks UI (no worker integration)
       - All 1000+ iterations run synchronously
       - No simulation history/revert
       - No multi-scenario comparisons from UI
       - Chart image captures entire container (not optimized)

       ---
       6. INSPECT PAGE (apps/web/src/app/(dashboard)/project/[id]/inspect/page.tsx)

       Purpose: Cross-scenario interaction analysis (delta decomposition)

       Selection Flow:
       Scenario Cards Grid (all sceneries × all years as bars)
         ↓
       Click bar → select Point A
         ↓
       Click another bar → select Point B
         ↓
       Inline Analysis activates (if both points selected)

       Analysis Computed via useCompareAnalysis Hook:

       1. Get tier-0 values:
         - Value A: getNodeValue(tier0, sceneryA, yearA, nodeMap, projectData)
         - Value B: getNodeValue(tier0, sceneryB, yearB, nodeMap, projectData)
       2. Identify drivers: All non-tier-0 non-hidden nodes
       3. Calculate impacts (ONE-AT-A-TIME deep perturbation):
         - For each node, override its value to yearB value
         - Propagate through VARIABLE formulas
         - Measure delta from base tier-0
         - Sort by |impact|
       4. Display:
         - KPI hero: A value → delta (%) → B value
         - ImpactCards: 8 top drivers with bar visualization
         - ImpactTable: detailed breakdown
         - Waterfall button: navigate to /waterfall?sa=...&ya=...&sb=...&yb=...

       Key Components:
       - ScenarioCard: Bar chart per scenery, clickable
       - ImpactCards: Proportional bars (green/red for +/-)
       - ImpactTable: sortable table with old/new values
       - InformationModal: toggle which nodes to include

       What's Missing:
       - No sensitivity thresholds
       - No scenario weighting
       - No tornado charts
       - No forward-looking projections
       - No branching scenario analysis

       ---
       7. BUILD PAGE (apps/web/src/app/(dashboard)/project/[id]/build/page.tsx)

       Purpose: Node tree editor with React Flow, variables table, CSV import/export

       State Management:
       - selectedNodeId, showNodeForm, parentNodeId, editVariable
       - selectedScenery, currentYearIndex, hiddenNodes
       - showUniteModal, uniteNodeId

       Data Flows:

       Node Tree Visualization:
       - BuildCanvas: React Flow diagram
       - Reads positions from project.position (JSON)
       - Shows nodes with tier-based styling
       - Drag-to-reposition → save to DB
       - Double-click to edit

       Calculated Values:
       - calculatedMap: Map<nodeId, CalculatedScenery[]>
       - Per VARIABLE node: computeCalculatedValues(node, projectData, nodeMap)
       - Used in VariablesTable to show computed results
       - Recomputed when project changes (via useMemo)

       CSV Export:
       - Header: "LABEL,NAME,2024,2025,...,20XX"
       - CONSTANT rows: direct scenery values
       - VARIABLE rows: calculated values from calculatedMap
       - Semicolon separator
       - 2 decimal places

       Node Form Dialog:
       - Create: set parentNodeId
       - Edit: pre-fill from selected node
       - Can switch CONSTANT ↔ VARIABLE (warns if data loss)
       - Open Unite modal from form → populate distribution

       Unite Modal: (for adding CONSTANT distributions)
       - Select distribution shape
       - Set parameters (mean, stdev, min, max, etc.)
       - Save → updates Scenery with distribution

       Limitations:
       - No formula validation
       - No circular reference detection
       - Node positions not auto-saved (manual drag save)
       - CSV import structure undocumented
       - Unite modal flow unclear to users

       ---
       8. SCENARIO PAGE (apps/web/src/app/(dashboard)/project/[id]/scenario/page.tsx)

       Purpose: Sensitivity analysis with 5×5 grid

       Workflow:
       1. Select 2 CONSTANT nodes
       2. Set growth % (default 10)
       3. Optionally adjust slider values
       4. Preview sensitivity grid (5×5)
       5. Save as new scenario

       Grid Calculation:
       - Node0 variations: [base - 2×%, base - %, base, base + %, base + 2×%]
       - Node1 variations: same 5 points
       - For each (i, j) pair:
         - Replace node0 ID with node0 variation[j]
         - Replace node1 ID with node1 variation[i]
         - Keep other nodes at current scenery values
         - Evaluate tier-0 formula
         - Store in 5×5 matrix

       Display:
       - Rows/columns labeled with absolute values + percentages
       - Center cell (base case) highlighted bold
       - Green for positive delta, red for negative
       - Saves as new scenery with same value for all years

       Limitations:
       - Only 2 variables (hardcoded to 5×5)
       - No multi-year sensitivity
       - No Tornado charts
       - No interactive sliders in grid view
       - Saved scenario has flat values (no growth)

       ---
       9. WATERFALL PAGE (apps/web/src/app/(dashboard)/project/[id]/waterfall/page.tsx)

       Purpose: Waterfall chart decomposing tier-0 to component drivers

       Flow:
       - Parses query params: ?sa=sceneryA&ya=year&sb=sceneryB&yb=year&nodes=1,2,3
       - Falls back to default (first scenery, default year)
       - Shows base value → drivers → final value
       - Uses Plotly (if available) or Visx fallback

       Calculation:
       1. Tier-0 base value (scenario A, year A)
       2. For each selected node:
         - Compute value in scenario A
         - Compute value in scenario B
         - Delta = B - A
       3. For each node:
         - If multiply-only: pro-rata share of total delta
         - If divide-only: isolate impact by overriding in formula
         - If mixed: use deep node override approach
       4. Waterfall chart: bars stack to final

       Components:
       - Node selector modal (checkbox grid)
       - VisxWaterfall: custom SVG renderer
       - Handles currency formatting (€)

       Missing:
       - No animation
       - Limited to 2 scenarios (no 3-way comparison)
       - No drill-down into sub-nodes
       - No export to image

       ---
       10. FORMULA SYSTEM

       Core Files:

       parser.ts - Recursive Resolution

       buildNodeMap(nodes) → Map<id, node>
       resolveFormulaValue(formula, scenery, year, nodeMap, project)
         ├─ For each token in formula:
         │   ├─ If number (node ID):
         │   │   ├─ If CONSTANT: get scenery.years[year]
         │   │   │   └─ Resolve dynamic years if present
         │   │   └─ If VARIABLE: recursive call (visited set)
         │   └─ If string: operator, pass through
         └─ Join parts → evaluateExpression()

       computeCalculatedValues(node, project, nodeMap)
         └─ For each scenery × year: resolveFormulaValue()
         └─ Return array of { name, years: {...} }

       Dynamic Years Mechanism:
       - Special tokens in formula:
         - 1 = node's defaultGrowthPercentage
         - 2 = project's defaultGrowthPercentage
         - 3 = scenery value at project.defaultYear
         - 4 = scenery value at previous year
       - Resolved per-year for forecasting

       evaluator.ts - Expression Evaluation

       - Uses mathjs (supports ^, *, /, +, -, parentheses)
       - Handles:
         - Implicit multiplication: 5(3) → 5*(3)
         - Null coercion: *null → *1 (neutral element)
         - Division by zero: returns null
       - Returns number | null

       impact.ts - Waterfall Analysis

       getNodeValue(node, scenery, year, nodeMap, project)
         → number (resolves CONST or VARIABLE)

       calculateTier0WithOverride(tier0, overrideNodeId, overrideValue, ...)
         → tier0 value with one node swapped

       calculateMultiplyImpacts(nodeData, tier0OldVal)
         ├─ Direct impact = change × other nodes' values
         └─ Interaction term = product of changes

       calculateDivideImpacts(nodeData, formula, tier0OldVal, tier0NewVal, ...)
         └─ Isolate each node's contribution via override

       calculateDeepNodeImpact(tier0, targetNodeId, targetNewValue, ...)
         ├─ Override target as CONSTANT in nodeMap
         └─ Recursively evaluate tier-0 (propagates through VARIABLE ancestors)

       Node Reference Graph:
       - Formula is token array: [nodeId1, "+", nodeId2, "*", nodeId3]
       - Supports arbitrary nesting via parentheses (handled by mathjs)
       - No bidirectional references (acyclic DAG enforced by visited set)

       ---
       11. IMPACT ANALYSIS HOOK (apps/web/src/hooks/use-impact-analysis.ts)

       Hook 1: useScenarioOverview
       - Computes tier-0 value per scenario per year
       - Returns SceneryOverviewData[] (grid of yearly values)

       Hook 2: useCompareAnalysis
       - Takes two points (scenery A/B, year A/B)
       - Filters nodes by selectedNodeIds (null = all)
       - Uses ONE-AT-A-TIME deep perturbation (not formula-aware)
       - Returns: { impacts[], tier0Value, tier0Value2, modalItems }
       - Handles showInfoModal for node filtering

       ---
       12. PRISMA SCHEMA & DATA MODELS

       User → Project (1:N) → Node (1:N) → Scenery (1:N)

       Node Model:
       {
         id, projectId, parentNodeId (tree), tier, name, description,
         type (CONSTANT|VARIABLE),
         distributionShape (JSON array),
         unit (for CONSTANT), formula (token array),
         hiddenTable, hiddenNode, status,
         sceneries (relation to Scenery)
       }

       Scenery Model:
       {
         id, nodeId, name (scenario name),
         years (JSON: { "2024": 1000, "2025": 1100 }),
         dynamicYears (JSON array of { year, formula }),
         status
       }

       Simulation Model:
       {
         id, projectId, name, description, steps, color,
         nodes (JSON array of selected node IDs),
         samples (JSON array of raw values),
         csvData (JSON array of flat records),
         chartImage (base64 PNG),
         operationData (JSON array of 11 percentiles),
         executionTime (seconds), progress (0-100), status
       }

       JSON Casts: Wrapper functions in typed-prisma.ts handle unknown→typed conversions

       ---
       13. COMPONENTS ECOSYSTEM
       ┌───────────────────────┬───────────────────────────────────────────────────────────┐
       │       Component       │                          Purpose                          │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ SimulationConfigPanel │ Form for sim config, node selection, color picker         │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ HistogramChart        │ SVG histogram with quartile lines (custom, no Visx)       │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ HistogramChart (old)  │ Recharts-based version (legacy?)                          │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ NodeValuesModal       │ Table of per-node per-iteration values                    │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ ImpactCards           │ Proportional bar cards for drivers                        │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ ImpactTable           │ Detailed impact table with sorting                        │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ ScenarioCard          │ Yearly bars per scenario (clickable)                      │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ InlineWaterfall       │ Embedded waterfall in inspect page                        │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ BuildCanvas           │ React Flow tree editor                                    │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ VariablesTable        │ Bottom panel showing node values + year/scenery selectors │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ NodeFormDialog        │ CRUD for nodes, handles type switching                    │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ UniteModal            │ Distribution parameter editor                             │
       ├───────────────────────┼───────────────────────────────────────────────────────────┤
       │ VisxWaterfall         │ Custom waterfall (Visx-based)                             │
       └───────────────────────┴───────────────────────────────────────────────────────────┘
       ---
       14. CRITICAL DATA FLOWS

       Simulate:
       Project loaded → constantNodes filtered (CONSTANT + distrib)
       → User selects nodes + steps
       → runSimulation() [client]
       → samples, csvData, percentiles
       → Chart renders (histogram, percentiles)
       → Create/update simulation mutation
       → Persisted in DB

       Inspect:
       Project loaded → tier0 values per scenery/year computed
       → User clicks 2 bars (Point A, B)
       → useCompareAnalysis triggered
       → Deep node impacts calculated (OAT)
       → Top 8 drivers sorted by |impact|
       → ImpactCards + Table rendered
       → User can navigate to Waterfall

       Scenario:
       Project loaded → inputNodes (CONSTANT, !hiddenNode)
       → User selects 2 nodes
       → Slider/input adjust values
       → Grid computed (5×5)
       → User saves → createNoPropagation mutation
       → New scenery created with flat values

       Build:
       Project loaded → nodeMap + calculatedMap built
       → User drags node → onSavePosition mutation
       → User edits node → NodeFormDialog open
       → CSV export uses calculatedMap for VARIABLE rows
       → Node form can open UniteModal for distributions

       ---
       15. MISSING / LIMITED FEATURES

       Analytics:
       - No variance-based sensitivity (only deterministic grid)
       - No correlation analysis between inputs
       - No tail risk analysis (VaR, CVaR)
       - No confidence intervals on percentiles
       - No regression/elasticity analysis

       Simulation:
       - No worker integration (client-side only)
       - No progress streaming (for large step counts)
       - No parallel runs (ensemble)
       - No latin hypercube sampling (only direct sampling)
       - No antithetic variates
       - No adaptive stopping

       Modeling:
       - No multi-period dynamic programming
       - No stochastic branching
       - No jump diffusion models
       - No regime-switching
       - No Bayesian parameter updates

       UI/UX:
       - No simulation comparison tool (side-by-side)
       - No custom percentile selection (hardcoded 0, 10, 20, ...)
       - No 3D sensitivity surface
       - No interactive Tornado chart
       - No report generation
       - No collaboration/sharing

       Data Management:
       - No data versioning (overwrite on save)
       - No rollback capability
       - No audit trail (who changed what when)
       - No snapshot/checkpoint system
       - No merge/conflict resolution

       Performance:
       - computeCalculatedValues O(nodes × sceneries × years)
       - No caching of intermediate values
       - No incremental updates
       - No sampling without replacement

       ---
       16. ARCHITECTURE PATTERNS

       Typed Wrapper Pattern:
       - Raw Prisma JSON → typed helpers (typedNodes(), typedProject())
       - Reduces as any casts scattered in 20+ files

       Recursive Formula Evaluation:
       - resolveFormulaValue() handles arbitrary depth
       - Visited set prevents infinite loops
       - Works for both deterministic and stochastic modes

       One-At-A-Time (OAT) Sensitivity:
       - Each variable changed independently
       - Propagates through full DAG
       - Doesn't require formula classification (works for any shape)
       - More expensive but complete

       Hook-Based State Management:
       - useScenarioOverview + useCompareAnalysis decouple data from rendering
       - Enables modal toggle without recomputation

       Client-Side Simulation:
       - Full Monte Carlo runs in browser (no network latency)
       - Better for exploration (quick iterations)
       - Blocks UI during large runs

       ---
       This completes the comprehensive analysis. The system is a well-structured financial modeling
       platform with strong fundamentals in formula evaluation and sensitivity analysis, but lacks advanced
       simulation capabilities and multi-scenario orchestration.