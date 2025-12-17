# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-16

### Added

- Initial release of AI Key Leak Auditor.
- Manifest V3 configuration.
- Popup UI with "Green" and "Red" states.
- Content script for scanning DOM, innerHTML, script sources, and stylesheets.
- Regex detection engine for:
  - OpenAI (sk-...)
  - OpenAI Project (sk-proj-...)
  - Google Gemini/PaLM (AIza...)
  - Anthropic (sk-ant-...)
  - Hugging Face (hf_...)
  - Replicate (r8_...)
  - Pinecone (pcsk_...)
  - Generic/Suspicious assignments (`apiKey = "..."`)
- Clipboard copy functionality for detected keys.
- Offline-only architecture (no background analytics).
- Compliance updates:
  - Added ESLint configuration for code quality.
  - Implemented standardized logging module `[AUDIT-Core]`.
  - Removed Service Worker requirement from PRD (Direct communication architecture).
