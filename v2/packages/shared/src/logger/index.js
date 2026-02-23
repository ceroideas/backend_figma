/* eslint-disable no-console */
const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
// Detect environment
const isBrowser = typeof window !== "undefined";
function env(key) {
    try {
        return (typeof process !== "undefined" && process?.env?.[key]) || "";
    }
    catch {
        return "";
    }
}
function getLogLevel() {
    const val = isBrowser ? env("NEXT_PUBLIC_LOG_LEVEL") : env("LOG_LEVEL");
    if (val && val in LEVELS)
        return val;
    return env("NODE_ENV") === "production" ? "warn" : "debug";
}
function getFormat() {
    if (isBrowser)
        return "pretty";
    const val = env("LOG_FORMAT");
    if (val === "json")
        return "json";
    if (val === "pretty")
        return "pretty";
    return env("NODE_ENV") === "production" ? "json" : "pretty";
}
// ANSI colors for terminal
const ANSI = {
    reset: "\x1b[0m",
    dim: "\x1b[2m",
    debug: "\x1b[36m", // cyan
    info: "\x1b[32m", // green
    warn: "\x1b[33m", // yellow
    error: "\x1b[31m", // red
    ns: "\x1b[35m", // magenta
};
// CSS colors for browser console
const CSS = {
    debug: "color:#06b6d4",
    info: "color:#22c55e",
    warn: "color:#f59e0b",
    error: "color:#ef4444;font-weight:bold",
    ns: "color:#a855f7",
    dim: "color:#9ca3af",
    reset: "",
};
function timestamp() {
    const d = new Date();
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    const s = String(d.getSeconds()).padStart(2, "0");
    const ms = String(d.getMilliseconds()).padStart(3, "0");
    return `${h}:${m}:${s}.${ms}`;
}
function extractError(data) {
    if (data instanceof Error)
        return { cleaned: undefined, err: data };
    if (data && typeof data === "object" && "err" in data) {
        const { err, ...rest } = data;
        if (err instanceof Error) {
            return { cleaned: Object.keys(rest).length > 0 ? rest : undefined, err };
        }
    }
    return { cleaned: data };
}
function formatPrettyTerminal(level, ns, msg, data) {
    const { cleaned, err } = extractError(data);
    const lvl = level.toUpperCase().padEnd(5);
    const prefix = `${ANSI.dim}${timestamp()}${ANSI.reset} ${ANSI[level]}${lvl}${ANSI.reset} ${ANSI.ns}[${ns}]${ANSI.reset}`;
    const parts = [`${prefix} ${msg}`];
    if (cleaned !== undefined)
        parts.push(cleaned);
    if (err)
        parts.push(`\n${err.stack ?? err.message}`);
    return parts;
}
function formatPrettyBrowser(level, ns, msg, data) {
    const { cleaned, err } = extractError(data);
    const lvl = level.toUpperCase().padEnd(5);
    const template = `%c${timestamp()} %c${lvl} %c[${ns}]%c ${msg}`;
    const styles = [CSS.dim, CSS[level], CSS.ns, CSS.reset];
    const parts = [template, ...styles];
    if (cleaned !== undefined)
        parts.push(cleaned);
    if (err)
        parts.push(err);
    return parts;
}
function formatJson(level, ns, msg, data) {
    const { cleaned, err } = extractError(data);
    const obj = {
        ts: new Date().toISOString(),
        level,
        ns,
        msg,
    };
    if (cleaned !== undefined)
        obj.data = cleaned;
    if (err) {
        obj.error = { message: err.message, stack: err.stack };
    }
    return [JSON.stringify(obj)];
}
function makeLogger(ns) {
    const minLevel = LEVELS[getLogLevel()];
    const format = getFormat();
    function emit(level, msg, data) {
        if (LEVELS[level] < minLevel)
            return;
        let parts;
        if (format === "json") {
            parts = formatJson(level, ns, msg, data);
        }
        else if (isBrowser) {
            parts = formatPrettyBrowser(level, ns, msg, data);
        }
        else {
            parts = formatPrettyTerminal(level, ns, msg, data);
        }
        // stdout/stderr split: error and warn go to stderr, rest to stdout
        if (level === "error" || level === "warn") {
            console.error(...parts);
        }
        else {
            console.log(...parts);
        }
    }
    return {
        debug: (msg, data) => emit("debug", msg, data),
        info: (msg, data) => emit("info", msg, data),
        warn: (msg, data) => emit("warn", msg, data),
        error: (msg, data) => emit("error", msg, data),
        child: (sub) => makeLogger(`${ns}:${sub}`),
    };
}
export function createLogger(namespace) {
    return makeLogger(namespace);
}
//# sourceMappingURL=index.js.map