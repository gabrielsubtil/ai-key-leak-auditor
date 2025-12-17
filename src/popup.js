/**
 * AI Key Leak Auditor - Popup Logic
 * Orchestrates the scan, fetches resources (to bypass CORS), and renders results.
 */

/* global logger, scanText */


// Assumes logger.js and utils.js are loaded before this script in popup.html

document.addEventListener("DOMContentLoaded", () => {
    logger.info("Popup initialized");
    startScan();
});

function startScan() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs[0]) {
            showError("No active tab found.");
            return;
        }

        logger.info("Sending scan message to content script");

        chrome.tabs.sendMessage(tabs[0].id, { action: "scan" }, async (response) => {
            if (chrome.runtime.lastError) {
                logger.error("Communication error", chrome.runtime.lastError.message);
                showError("Erro ao comunicar com a página. Recarregue (F5) e tente novamente.");
                return;
            }

            if (!response) {
                showError("Sem resposta do script de conteúdo.");
                return;
            }

            try {
                processScan(response);
            } catch (err) {
                logger.error("Processing error", err.message);
                showError("Erro interno ao processar auditoria.");
            }
        });
    });
}

async function processScan(data) {
    const { domContent, resources } = data;
    const allFindings = [];
    let scannedCount = 0;

    // 1. Scan DOM
    const domFindings = scanText(domContent, "DOM/HTML");
    allFindings.push(...domFindings);
    scannedCount++;

    // 2. Fetch and Scan Resources
    // We are in popup context, so we have host_permissions to fetch content
    const fetchPromises = resources.map(async (url) => {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                logger.warn("Fetch failed", `${url} (${response.status})`);
                return;
            }
            const text = await response.text();
            const findings = scanText(text, url);
            allFindings.push(...findings);
            scannedCount++;
        } catch (err) {
            logger.warn("Fetch error", `${url}: ${err.message}`);
        }
    });

    await Promise.all(fetchPromises);

    renderResults({
        matches: allFindings,
        stats: {
            totalFiles: scannedCount,
            bypassed: resources.length + 1 - scannedCount // +1 for DOM
        }
    }); // Using existing function structure
}

function showError(msg) {
    document.getElementById("loading").classList.add("hidden");
    const app = document.getElementById("app");
    app.innerHTML = `<div class="content"><p style="color: red; text-align: center;">${msg}</p></div>`;
}

function renderResults(report) {
    document.getElementById("loading").classList.add("hidden");

    if (report.matches.length === 0) {
        showSafeState(report.stats);
    } else {
        showDangerState(report.matches);
    }
}

function showSafeState(stats) {
    const el = document.getElementById("safe-state");
    el.classList.remove("hidden");
    document.getElementById("safe-details").innerText =
        `Foram analisados ${stats.totalFiles} arquivos (HTML, JS, CSS) usando verificação estática local.`;
}

function showDangerState(matches) {
    const el = document.getElementById("danger-state");
    el.classList.remove("hidden");

    const tbody = document.querySelector("#results-table tbody");
    tbody.innerHTML = "";

    matches.forEach(match => {
        const tr = document.createElement("tr");

        const apiTd = document.createElement("td");
        apiTd.textContent = match.provider;

        const fileTd = document.createElement("td");
        fileTd.textContent = match.file;
        fileTd.title = match.file; // Tooltip for long names

        const snippetTd = document.createElement("td");
        snippetTd.className = "snippet-cell";
        snippetTd.textContent = match.snippet + "...";
        snippetTd.title = "Clique para copiar";
        snippetTd.onclick = () => {
            navigator.clipboard.writeText(match.fullMatch).then(() => {
                const original = snippetTd.textContent;
                snippetTd.textContent = "Copied!";
                setTimeout(() => snippetTd.textContent = original, 1000);
            });
        };

        tr.appendChild(apiTd);
        tr.appendChild(fileTd);
        tr.appendChild(snippetTd);
        tbody.appendChild(tr);
    });

    // Setup Copy Report Button
    const btn = document.getElementById("copy-report-btn");
    // Pass current URL to generateReport
    btn.onclick = () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            const url = tabs[0] ? tabs[0].url : "unknown";
            generateReport(matches, url);
        });
    };
}

function generateReport(matches, url) {
    const report = {
        timestamp: new Date().toISOString(),
        url: url,
        userAgent: navigator.userAgent,
        logs: logger.history,
        findings: matches.map(m => ({
            provider: m.provider,
            triggerRule: m.trigger,
            file: m.file,
            snippet: m.snippet,
            context: m.context, // New Context Field
            fullMatchLength: m.fullMatch.length,
            fullMatch: m.fullMatch
        }))
    };

    const blob = JSON.stringify(report, null, 2);
    navigator.clipboard.writeText(blob).then(() => {
        const btn = document.getElementById("copy-report-btn");
        const original = btn.textContent;
        btn.textContent = "✅ Relatório Copiado com Sucesso!";
        setTimeout(() => btn.textContent = original, 2000);
    }).catch(err => {
        logger.error("Clipboard error", err);
        alert("Erro ao copiar relatório.");
    });
}
