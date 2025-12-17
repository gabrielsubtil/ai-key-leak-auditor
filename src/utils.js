/**
 * AI Key Leak Auditor - Utilities & Scanner
 * Shared logic for regex scanning.
 */

const RISK_PATTERNS = [
    {
        provider: "OpenAI",
        regex: /sk-[a-zA-Z0-9]{30,}/g,
        trigger: "OpenAI classic key"
    },
    {
        provider: "OpenAI Project",
        regex: /sk-proj-[a-zA-Z0-9-_]{50,}/g,
        trigger: "OpenAI Project key"
    },
    {
        provider: "Google AI/Gemini (AIza)",
        regex: /AIza[0-9A-Za-z-_]{35}/g,
        trigger: "Google Cloud API Key"
    },
    {
        provider: "Anthropic",
        regex: /sk-ant-[a-zA-Z0-9-_]{30,}/g,
        trigger: "Anthropic Key"
    },
    {
        provider: "Hugging Face",
        regex: /hf_[a-zA-Z0-9]{30,}/g,
        trigger: "Hugging Face Token"
    },
    {
        provider: "Replicate",
        regex: /r8_[a-zA-Z0-9]{30,}/g,
        trigger: "Replicate Token"
    },
    {
        provider: "Pinecone",
        regex: /pcsk_[a-zA-Z0-9]{30,}/g,
        trigger: "Pinecone Key"
    },
    {
        provider: "Azure OpenAI",
        regex: /[0-9a-fA-F]{32}/g,
        trigger: "Azure OpenAI Key"
    },
    {
        provider: "Cohere",
        regex: /co(?:here)?-[a-zA-Z0-9]{30,}/g,
        trigger: "Cohere API Key"
    }
];

// Keywords that indicate a Google Key is NOT for an LLM (False Positives)
const IGNORE_KEYWORDS = [
    "maps", "firebase", "analytics", "gtm-", "googletagmanager", "recaptcha", "youtube", "gapi",
    "translate", "geocoding", "places"
];

// Keywords that indicate high probability of AI usage (Required for ambiguous keys like Google/Azure)
const AI_KEYWORDS = [
    "gemini", "generative", "ai.google.dev", "vertex-ai", "google-genai",
    "openai", "anthropic", "cohere", "huggingface", "replicate", "pinecone",
    "llm", "api-key", "apikey", "auth", "token", "azure", "deployment"
];

function scanText(content, sourceName) {
    const findings = [];
    if (!content) return findings;

    RISK_PATTERNS.forEach(pattern => {
        let match;
        pattern.regex.lastIndex = 0;

        while ((match = pattern.regex.exec(content)) !== null) {
            const fullMatch = match[0];
            let displaySnippet = fullMatch.substring(0, 5) + "...";

            // Capture context (50 chars before and after)
            const start = Math.max(0, match.index - 50);
            const end = Math.min(content.length, match.index + fullMatch.length + 50);
            const context = content.substring(start, end);
            const lowerContext = context.toLowerCase();

            let isFalsePositive = false;

            // 1. Universal Exclusion: Skip if context contains explicit ignore terms
            if (IGNORE_KEYWORDS.some(kw => lowerContext.includes(kw))) {
                isFalsePositive = true;
            }

            // 2. Provider Specific Logic
            if (!isFalsePositive) {
                if (pattern.provider === "Google AI/Gemini (AIza)") {
                    // Strict Mode for Google: MUST have AI context
                    if (!AI_KEYWORDS.some(kw => lowerContext.includes(kw))) {
                        isFalsePositive = true;
                    }
                }

                else if (pattern.provider === "Azure OpenAI") {
                    // Strict Mode for Azure: MUST have 'azure' or 'openai' or 'api' context
                    const azureRequired = ["azure", "openai", "api-key", "apikey"];
                    if (!azureRequired.some(kw => lowerContext.includes(kw))) {
                        isFalsePositive = true;
                    }
                }
            }

            if (!isFalsePositive) {
                findings.push({
                    provider: pattern.provider,
                    file: sourceName.split("/").pop() || sourceName,
                    fullMatch: fullMatch,
                    snippet: displaySnippet,
                    index: match.index,
                    trigger: pattern.trigger,
                    context: context
                });
            }
        }
    });
    return findings;
}

// Expose to window for usage in popup.js
if (typeof window !== "undefined") {
    window.scanText = scanText;
    window.RISK_PATTERNS = RISK_PATTERNS;
}
