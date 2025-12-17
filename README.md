# AI Key Leak Auditor

**AI Key Leak Auditor** é uma extensão para Google Chrome focada em segurança, projetada para auditar e identificar chaves de API de Inteligência Artificial (como OpenAI, Google Gemini, Anthropic, etc.) que possam ter sido vazadas ou expostas acidentalmente no código-fonte de páginas web.

🎯 **Objetivo Principal**: Este projeto foi criado pensando especialmente nos jovens entusiastas e na comunidade de **"Vibe Coding"**. O objetivo é ajudá-los a verificar se suas aplicações e protótipos contêm dados sensíveis expostos que não deveriam estar lá, promovendo uma cultura de segurança desde os primeiros passos no desenvolvimento.

## 🚀 Funcionalidades

- **Varredura Ativa**: Analisa o código-fonte da página atual em busca de padrões de chaves de API conhecidos.
- **Detecção de Padrões**: Suporta diversos provedores, incluindo:
  - OpenAI (`sk-...`)
  - Google AI / Gemini (`AIza...`)
  - Anthropic (`sk-ant-...`)
  - Hugging Face (`hf_...`)
  - Pinecone, Replicate, Cohere e Azure OpenAI.
- **Redução de Falsos Positivos**: Algoritmos inteligentes para distinguir chaves reais de strings aleatórias ou IDs públicos.
- **Interface Intuitiva**: Popup simples para visualizar os resultados da auditoria.
- **Logs de Segurança**: Mantém um registro (log) das detecções para análise posterior (armazenamento local).

## 🚧 Limitações Conhecidas (WIP)

⚠️ **Atenção**: Este projeto ainda está em estágio inicial de desenvolvimento.

- **Falsos Positivos**: A ferramenta **ainda apresenta muitos falsos positivos**. Ela pode sinalizar strings aleatórias ou IDs públicos como se fossem chaves secretas.
- **Precisão**: O algoritmo de detecção precisa de refinamento constante. Recomendamos sempre verificar manualmente o que foi detectado.

**Precisamos da sua ajuda!** Estamos em busca de bons desenvolvedores para colaborar e tornar a detecção mais precisa e confiável.

## 📦 Instalação

Como este projeto ainda não está na Chrome Web Store, você deve instalá-lo em modo de desenvolvedor:

1. Clone este repositório ou baixe o código fonte.
2. Abra o Google Chrome e navegue para `chrome://extensions/`.
3. Habilite o **Modo do desenvolvedor** no canto superior direito.
4. Clique em **Carregar sem compactação** (Load unpacked).
5. Selecione a pasta deste projeto (onde está o arquivo `manifest.json`).

## 🛠️ Como Usar

1. Navegue até a página que deseja auditar.
2. Clique no ícone do **AI Key Leak Auditor** na barra de ferramentas do Chrome.
3. Clique no botão **"Scan"** (ou a varredura pode iniciar automaticamente dependendo da configuração).
4. Veja os resultados listados no popup.
   - 🔴 **Crítico**: Chaves de API de alto risco detectadas.
   - 🟡 **Aviso**: Possíveis chaves ou padrões suspeitos.

## 🤝 Contribuição

Contribuições são fundamentais para este projeto, especialmente para **reduzir a taxa de falsos positivos** e melhorar a precisão da detecção. Se você é um desenvolvedor experiente, sua ajuda será muito bem-vinda para refinar nossos regexes e lógicas de validação!

1. Faça um Fork do projeto.
2. Crie uma Branch para sua Feature (`git checkout -b feature/NovaFeature`).
3. Faça o Commit de suas mudanças (`git commit -m 'Adiciona suporte ao provedor X'`).
4. Faça o Push para a Branch (`git push origin feature/NovaFeature`).
5. Abra um Pull Request.

## 📝 Licença

**PolyForm Shield License 1.0.0**

> ⚠️ **Aviso Importante**:
>
> "Este software é gratuito para uso, inclusive comercial (prestação de serviços). No entanto, é estritamente proibido vender, licenciar ou comercializar este software ou versões modificadas dele como um produto autônomo."

Veja o arquivo [LICENSE](LICENSE) para o texto completo.
