# 🚀 Agente Jira - Guia de Retomada

Este projeto foi configurado para analisar a saúde, fluxo e produtividade ágil do time, integrado ao Jira do Bradesco.

## ✅ O que já está pronto?
1.  **Conexão Jira**: Configurada para `jira.bradesco.com.br` com autenticação híbrida.
2.  **Visual Corporativo**: Interface Clean/Light mode com cores institucionais.
3.  **Filtros Inteligentes**:
    *   Filtra itens pela **Data de Atualização** (igual ao JQL `updated`).
    *   Campo "Team" configurável.
4.  **Módulos de Análise Operacionais**:
    *   **Módulo A (Fluxo)**: Identifica gargalos (Pré-Dev vs Dev vs HML).
    *   **Módulo B (Valor)**: Calcula APF Potencial vs Ativado (Campo `12318`).
    *   **Módulo C (Qualidade)**: Monitora bugs abertos no backlog.
    *   **Produtividade Corporativa**: Métricas de Horas Totais / APF Ratio.

## ▶️ Como rodar o projeto novamente?

Se você fechar o VS Code ou o terminal, siga estes passos para voltar:

1.  Abra o terminal nesta pasta (`\jira-health-agent`).
2.  Execute o comando:
    ```powershell
    npm run dev
    ```
3.  O terminal mostrará um link (geralmente `http://localhost:3000` ou `3001`).
4.  Abra esse link no navegador.
5.  Suas configurações de filtro estarão salvas (se não limpou o cache do navegador).

## 🛠️ Ajustes Recentes (Código)
*   **`src/lib/analyzer.ts`**:
    *   Implementação dos Módulos A, B e C.
    *   Definição de status (Hardcoded) para categorização de itens.
    *   Cálculo de produtividade (Horas/PF).
*   **`src/lib/jira-api.ts`**: JQL ajustado para buscar por `updated` e `Team`.

---
*Atualizado em - 04/02/2026*
