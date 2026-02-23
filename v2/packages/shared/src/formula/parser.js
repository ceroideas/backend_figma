import { evaluateExpression } from "./evaluator";
import { createLogger } from "../logger";
const log = createLogger("shared:formula");
/**
 * Build a Map of nodeId → NodeWithSceneries for O(1) lookups.
 * Eliminates the N+1 query problem from v1.
 */
export function buildNodeMap(nodes) {
    const map = new Map();
    for (const node of nodes) {
        map.set(node.id, node);
    }
    return map;
}
/**
 * Resolve dynamic years for a scenery.
 * Port of Scenery.php getYearsAttribute() + processFormula().
 *
 * Dynamic year tokens:
 *   1 = node's defaultGrowthPercentage
 *   2 = project's defaultGrowthPercentage
 *   3 = scenery value at project's defaultYear
 *   4 = scenery value at previous year (year - 1)
 */
export function resolveDynamicYears(baseYears, dynamicYears, node, project) {
    const years = { ...baseYears };
    if (!dynamicYears || dynamicYears.length === 0)
        return years;
    for (const dy of dynamicYears) {
        if (!dy.year || !dy.formula)
            continue;
        const year = dy.year;
        let calculo = "";
        let isEmpty = false;
        if (dy.formula.length > 0) {
            for (const item of dy.formula) {
                const formulaParts = item.formula;
                if (!formulaParts || (Array.isArray(formulaParts) && formulaParts.length === 0)) {
                    isEmpty = true;
                    break;
                }
                calculo = processFormulaParts(formulaParts, node, project, calculo, years, year);
            }
            if (!isEmpty) {
                calculo = applyRegularExpressions(calculo);
                const value = evaluateExpression(calculo);
                if (value !== null) {
                    years[String(year)] = value;
                }
            }
        }
    }
    return years;
}
/**
 * Process formula parts for dynamic year calculation.
 * Port of Scenery.php processFormula().
 */
function processFormulaParts(formulaParts, node, project, calculo, years, currentYear) {
    let result = calculo;
    for (const value of formulaParts) {
        if (typeof value === "number") {
            switch (value) {
                case 1:
                    result += String(node.defaultGrowthPercentage ?? 0);
                    break;
                case 2:
                    result += String(project.defaultGrowthPercentage ?? 0);
                    break;
                case 3:
                    if (project.defaultYear !== null) {
                        result += String(years[String(project.defaultYear)] ?? 0);
                    }
                    break;
                case 4: {
                    const prevYear = currentYear - 1;
                    if (project.defaultYear !== null && project.defaultYear < prevYear) {
                        result += String(years[String(prevYear)] ?? 0);
                    }
                    break;
                }
            }
        }
        else {
            result += String(value);
        }
    }
    return result;
}
/**
 * Apply regex transformations to a formula string.
 * Port of Scenery.php applyRegularExpressions().
 */
function applyRegularExpressions(calculo) {
    let str = calculo;
    // Pattern: number immediately followed by "(" → implicit multiply
    for (let i = 0; i < 10; i++) {
        str = str.replace(/(\d)\(([^)]+)\)/g, "$1*($2)");
        str = str.replace(/\)\(/g, ")*(");
    }
    // Replace "*null" and "/null" with "*1"
    str = str.replace(/[*/]null/g, "*1");
    return str;
}
/**
 * Resolve a node formula for a specific scenery and year.
 * Port of Node.php getCalculatedAttribute() inner loop.
 *
 * For type VARIABLE (calculated) nodes, recursively resolves formula
 * by replacing node IDs with actual values from their sceneries.
 */
export function resolveFormulaValue(formula, sceneryName, year, nodeMap, project, visited = new Set()) {
    const parts = [];
    for (const token of formula) {
        if (typeof token === "number") {
            // Token is a node ID - resolve its value
            const refNode = nodeMap.get(token);
            if (!refNode) {
                parts.push("0");
                continue;
            }
            if (visited.has(token)) {
                // Circular reference protection
                parts.push("0");
                continue;
            }
            if (refNode.type === "CONSTANT") {
                // Type 1: get value directly from scenery
                const scenery = refNode.sceneries.find((s) => s.name === sceneryName);
                if (scenery) {
                    const resolvedYears = resolveDynamicYears(scenery.years, scenery.dynamicYears, refNode, project);
                    const val = resolvedYears[year];
                    parts.push(val !== undefined && val !== null ? String(val) : "null");
                }
                else {
                    parts.push("null");
                }
            }
            else {
                // Type 2: recursively evaluate its formula
                if (refNode.formula && refNode.formula.length > 0) {
                    visited.add(token);
                    const val = resolveFormulaValue(refNode.formula, sceneryName, year, nodeMap, project, visited);
                    visited.delete(token);
                    parts.push(val !== null ? String(val) : "null");
                }
                else {
                    parts.push("null");
                }
            }
        }
        else {
            // Token is an operator string (+, -, *, /, etc.)
            parts.push(String(token));
        }
    }
    const expression = parts.join(" ");
    log.debug("resolveFormulaValue", { formula, sceneryName, year, expression });
    return evaluateExpression(expression);
}
/**
 * Compute calculated values for a VARIABLE node across all sceneries and years.
 * Port of Node.php getCalculatedAttribute().
 */
export function computeCalculatedValues(node, project, nodeMap) {
    if (node.type !== "VARIABLE" || !node.formula || node.formula.length === 0) {
        return [];
    }
    const results = [];
    for (const sceneryName of project.sceneryNames) {
        const calculatedYears = {};
        for (let year = project.yearFrom; year <= project.yearTo; year++) {
            const yearStr = String(year);
            const value = resolveFormulaValue(node.formula, sceneryName, yearStr, nodeMap, project);
            calculatedYears[yearStr] = value;
        }
        results.push({
            name: sceneryName,
            years: calculatedYears,
        });
    }
    return results;
}
/**
 * Resolve the "old formula" — replaces node IDs with names for display.
 * Port of Node.php getOldFormulaAttribute().
 */
export function resolveFormulaDisplay(formula, nodeMap) {
    if (!formula || formula.length === 0)
        return "";
    return formula
        .map((token) => {
        if (typeof token === "number") {
            const node = nodeMap.get(token);
            return node ? node.name : `[Node ${token}]`;
        }
        return String(token);
    })
        .join(" ");
}
//# sourceMappingURL=parser.js.map