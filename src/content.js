/**
 * AI Key Leak Auditor - Content Script
 * Responsibility: Extract DOM and Resource URLs only.
 * No fetching specific content here to avoid CORS.
 */

// We don't need the logger here strictly if we are just passing data back, 
// but good for consistency if we wanted to log entry.
// For now, keep it simple.

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "scan") {
        const report = extractPageData();
        sendResponse(report);
    }
});

function extractPageData() {
    // 1. Get DOM content
    const domContent = document.documentElement.outerHTML;

    // 2. Identify External Resources
    const scripts = Array.from(document.querySelectorAll("script[src]")).map(s => s.src);
    const styles = Array.from(document.querySelectorAll("link[rel=\"stylesheet\"]")).map(l => l.href);

    // Deduplicate
    const resources = [...new Set([...scripts, ...styles])];

    return {
        domContent: domContent,
        resources: resources,
        pageTitle: document.title
    };
}
