export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

function resolveLogLevel(): LogLevel {
    const envLevel = (process.env.LOG_LEVEL || '').toLowerCase() as LogLevel;
    if (envLevel in LOG_LEVEL_PRIORITY) {
        return envLevel;
    }
    return process.env.NODE_ENV === 'production' ? 'info' : 'debug';
}

function shouldLog(level: LogLevel): boolean {
    const currentLevel = resolveLogLevel();
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[currentLevel];
}

function safeStringify(value: unknown): string {
    const seen = new WeakSet<object>();
    try {
        return JSON.stringify(value, (_key, val) => {
            if (typeof val === 'bigint') {
                return val.toString();
            }
            if (val instanceof Error) {
                return {
                    name: val.name,
                    message: val.message,
                    stack: process.env.NODE_ENV === 'production' ? undefined : val.stack,
                };
            }
            if (typeof val === 'object' && val !== null) {
                if (seen.has(val)) {
                    return '[Circular]';
                }
                seen.add(val);
            }
            return val;
        });
    } catch {
        return JSON.stringify({
            timestamp: new Date().toISOString(),
            level: 'error',
            message: 'Failed to serialize log entry',
        });
    }
}

function emit(level: LogLevel, message: string, ...args: unknown[]): void {
    if (!shouldLog(level)) {
        return;
    }

    const entry: Record<string, unknown> = {
        timestamp: new Date().toISOString(),
        level,
        message,
    };

    if (args.length === 1) {
        entry.context = args[0];
    } else if (args.length > 1) {
        entry.context = args;
    }

    const payload = safeStringify(entry);
    if (level === 'error') {
        process.stderr.write(`${payload}\n`);
    } else {
        process.stdout.write(`${payload}\n`);
    }
}

export const logger = {
    debug(message: string, ...args: unknown[]): void {
        emit('debug', message, ...args);
    },
    info(message: string, ...args: unknown[]): void {
        emit('info', message, ...args);
    },
    warn(message: string, ...args: unknown[]): void {
        emit('warn', message, ...args);
    },
    error(message: string, ...args: unknown[]): void {
        emit('error', message, ...args);
    },
};
