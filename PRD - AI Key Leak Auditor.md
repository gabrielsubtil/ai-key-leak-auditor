# Product Requirements Document (PRD): AI Key Leak Auditor

## 1. Visão Geral

* **Nome do Produto:** AI Key Leak Auditor (Chrome Extension)
* **Objetivo:** Uma ferramenta de auditoria de segurança client-side que varre o código-fonte (HTML), arquivos JavaScript e CSS carregados na aba ativa em busca de padrões de chaves de API de Inteligência Artificial expostas indevidamente.
* **Restrição Fundamental (Zero Conectividade):** Este plugin opera em isolamento total.
  * **Sem IA:** É estritamente proibido o uso de qualquer motor de Inteligência Artificial ou LLM.
  * **Sem MCP (Model Context Protocol):** É vetada a implementação de qualquer protocolo de contexto que envie dados para agentes externos.
  * **Sem APIs Externas:** O plugin não faz chamadas de rede para validar chaves, nem para consultar bases de dados de reputação.
* **Isolamento:** A lógica é 100% embarcada no pacote da extensão.
* **Público-alvo:** Desenvolvedores Front-End, Engenheiros de Segurança e DevOps.

## 2. Escopo Funcional

### 2.1. Coleta de Código

A extensão deve ser capaz de ler e processar três fontes de dados da aba ativa:

1. **DOM/HTML Renderizado:** O conteúdo atual de `document.documentElement.outerHTML`.
2. **Scripts Inline:** Conteúdo dentro de tags `<script>...</script>`.
3. **Recursos Externos (JS/CSS):**
    * Identificar todas as tags `<script src="...">` e `<link rel="stylesheet" href="...">`.
    * Executar um `fetch()` para obter o conteúdo bruto desses arquivos (apenas leitura do recurso estático, sem execução).

> **Nota Técnica:** Deve lidar com possíveis bloqueios de CORS solicitando a permissão `host_permissions: ["<all_urls>"]` no manifesto.

### 2.2. Motor de Detecção (Mecânico e Metódico)

O núcleo da extensão é um validador baseado estritamente em Expressões Regulares (Regex). Ele compara strings brutas contra uma tabela fixa.

* **Comportamento:** O motor não "pensa" nem "adivinha". Se o padrão bater, ele alerta.
* **Offline:** A validação ocorre inteiramente na memória do navegador do usuário. Nenhuma string é enviada para nuvem.

**Tabela de Definições de Risco (Blacklist):**

| Provedor | Padrão Regex (Simplificado para Detecção) | Gatilho de Risco |
| :--- | :--- | :--- |
| OpenAI | `sk-[a-zA-Z0-9]{30,}` | sk- seguido de hash longo. |
| OpenAI Project | `sk-proj-[a-zA-Z0-9-_]{50,}` | Prefixo de projeto novo. |
| Google Gemini/PaLM | `AIza[0-9A-Za-z-_]{35}` | Padrão exato de chaves Google Cloud. |
| Anthropic | `sk-ant-[a-zA-Z0-9-_]{30,}` | Chaves Claude. |
| Hugging Face | `hf_[a-zA-Z0-9]{30,}` | Tokens de acesso HF. |
| Replicate | `r8_[a-zA-Z0-9]{30,}` | Tokens Replicate. |
| Pinecone | `pcsk_[a-zA-Z0-9]{30,}` | Chaves Pinecone Serverless. |
| Genérico (Suspeito) | `apiKey['"]?\s*[:=]\s*['"][a-zA-Z0-9-_]{20,}['"]` | Atribuições diretas de variáveis suspeitas. |

### 2.3. Lógica de Validação

O sistema varre todo o texto coletado.

* Se **ZERO** correspondências forem encontradas -> **Estado VERDE**.
* Se **UMA OU MAIS** correspondências forem encontradas -> **Estado VERMELHO**.

## 3. Interface do Usuário (UI/UX)

### 3.1. Layout do Popup

O popup deve ser um quadrado fixo (ex: 400x400px).

**Estado 1: Limpo (Verde)**

* **Fundo:** Verde (#d4edda) ou Cabeçalho Verde Sólido.
* **Ícone:** Checkmark grande.
* **Texto:** "Nenhuma chave de IA detectada."
* **Detalhe:** "Foram analisados X arquivos (HTML, JS, CSS) usando verificação estática local."

**Estado 2: Comprometido (Vermelho)**

* **Fundo:** Vermelho (#f8d7da) ou Cabeçalho Vermelho Sólido.
* **Ícone:** Alerta/Perigo.
* **Texto Principal:** "ATENÇÃO: CHAVES ENCONTRADAS".
* **Tabela de Resultados:** Uma tabela compacta com as colunas:
  * **API:** (Ex: OpenAI, Google).
  * **Arquivo:** (Ex: index.js, Inline HTML).
  * **Snippet:** Trecho do código onde a chave foi achada (exibir os primeiros 5 chars + ... para contexto, nunca exibir a chave inteira para evitar que quem esteja olhando por cima do ombro copie, mas permitir copiar para clipboard para remoção).

## 4. Requisitos Técnicos e Arquitetura

### 4.1. Manifest V3 (manifest.json)

```json
{
  "manifest_version": 3,
  "name": "AI Key Auditor",
  "permissions": [
    "activeTab",
    "scripting"
  ],
  "host_permissions": [
    "<all_urls>"
  ],
  "action": {
    "default_popup": "popup.html"
  }
}
```

### 4.2. Fluxo de Execução

1. Usuário clica no ícone da extensão.
2. `popup.js` envia mensagem para `content_script.js`.
3. `content_script.js`:
    * Lê o DOM.
    * Lista URLs de scripts/styles.
    * Faz fetch do conteúdo textual desses URLs.
    * Concatena tudo.
    * Roda as Regex (Motor local, sem IA, sem validação externa).
    * Retorna o relatório JSON para o `popup.js`.
4. `popup.js` renderiza a tabela baseada no JSON recebido.

## 5. Padrões de Desenvolvimento & Conformidade (Google Chrome 2025)

A implementação deve aderir estritamente às políticas da Chrome Web Store vigentes em 2025.

### 5.1. Performance e Service Workers

* **Event-Driven:** O `background.js` (Service Worker) é opcional. Se utilizado, deve ser orientado a eventos. Para esta versão, a comunicação direta Popup -> Content Script é preferida por simplicidade.
* **Armazenamento:** Persistência de estado deve usar `chrome.storage.local`.
* **Leveza:** O pacote final (.crx / .zip) não deve conter bibliotecas mortas (tree-shaking obrigatório).

### 5.2. Segurança e Privacidade (Manifest V3 Strict)

* **Zero Trust Network:** O plugin NÃO deve fazer requisições de saída para validar chaves ou conectar-se a servidores MCP. A única atividade de rede permitida é o download dos assets (JS/CSS) da própria página que está sendo auditada.
* **Remote Code Execution (RCE):** É proibido carregar scripts externos (CDN) dinamicamente.
* **Content Security Policy (CSP):** A extensão deve operar sob a política `script-src 'self'`. `connect-src` deve ser restrito ou inexistente para domínios de terceiros.

### 5.3. Padrões de Código

* **Linter:** Uso obrigatório de ESLint com regras estritas.
* **Tipagem:** Preferencialmente TypeScript ou JSDoc robusto.

## 6. Convenções de Log e Versionamento

### 6.1. Versionamento Semântico (SemVer)

O projeto segue estritamente o SemVer 2.0.0:

* **MAJOR (X.0.0):** Mudanças incompatíveis na API ou lógica de detecção.
* **MINOR (0.X.0):** Adição de funcionalidades compatíveis com versões anteriores.
* **PATCH (0.0.X):** Correções de bugs ou atualizações de segurança.

### 6.2. Changelog

O arquivo `CHANGELOG.md` deve seguir o padrão Keep a Changelog.

### 6.3. Convenções de Logging

* **Formato:** `[AUDIT-Core] {NÍVEL}: {Mensagem} | {Contexto opcional}`
* **Regra de Produção:** O build de produção deve remover ou silenciar todos os logs de nível DEBUG e INFO.

## 7. Limitações Conhecidas (Disclaimer Brutal)

O desenvolvedor deve estar ciente:

* **Falsos Positivos:** O padrão AIza pode colidir com outras IDs do Google. O plugin reportará o risco e caberá ao humano verificar.
* **Ofuscação:** Se a chave estiver dividida em strings ('sk-' + 'part2'), a Regex falhará. Esta ferramenta é uma auditoria de primeiro nível.
* **Validade da Chave:** O plugin não sabe se a chave funciona ou se já foi revogada. Ele apenas aponta a existência do padrão sintático.

## 8. Critérios de Aceite

* [ ] O plugin instala no Chrome sem erros de manifesto.
* [ ] A verificação ocorre sem enviar dados para servidores externos (API, MCP ou LLM).
* [ ] Ao abrir em uma página segura, mostra tela VERDE.
* [ ] Ao abrir em uma página contendo `const k = "sk-12345..."`, mostra tela VERMELHA.
* [ ] O código segue SemVer e possui CHANGELOG.md.
