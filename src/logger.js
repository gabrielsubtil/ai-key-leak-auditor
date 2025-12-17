/**
 * AI Key Leak Auditor - Logger Module
 * Enforces PRD Format: [AUDIT-Core] {NÍVEL}: {Mensagem} | {Contexto opcional}
 */

/* eslint-disable no-console */

const LOG_PREFIX = "[AUDIT-Core]";
// Set this to false in production builds manually or via build script
const IS_DEBUG = true;

const logger = {
    history: [],
    _log: function (level, msg, context) {
        const timestamp = new Date().toISOString();
        const formatted = `${timestamp} ${LOG_PREFIX} ${level}: ${msg} ${context ? "| " + context : ""}`;
        this.history.push(formatted);
        return formatted;
    },
    info: (msg, context = "") => {
        const formatted = logger._log("INFO", msg, context);
        if (!IS_DEBUG) return;
        console.log(formatted);
    },
    warn: (msg, context = "") => {
        const formatted = logger._log("WARN", msg, context);
        console.warn(formatted);
    },
    error: (msg, context = "") => {
        const formatted = logger._log("ERROR", msg, context);
        console.error(formatted);
    },
    debug: (msg, context = "") => {
        const formatted = logger._log("DEBUG", msg, context);
        if (!IS_DEBUG) return;
        console.debug(formatted);
    }
};

// Expose strictly for internal usage (ES Modules in Chrome Ext)
// Since we are not using a bundler yet, we attach to self/window if needed or import
// For this simple architecture without modules in manifest, we'll include it first or use a simple IIFE pattern if we were bundling.
// But Manifest V3 supports ES modules in background/content if typed module.
// content scripts run somewhat isolated. We will just paste this utility or make it a separate file injected before.

// Simplest approach for "vanilla": Attached to global scope for content script content.js
if (typeof window !== "undefined") {
    window.logger = logger;
}
