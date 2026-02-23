export interface Logger {
    debug(msg: string, data?: unknown): void;
    info(msg: string, data?: unknown): void;
    warn(msg: string, data?: unknown): void;
    error(msg: string, data?: unknown): void;
    child(sub: string): Logger;
}
export declare function createLogger(namespace: string): Logger;
//# sourceMappingURL=index.d.ts.map