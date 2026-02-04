import { AnalysisConfig, JiraIssue } from '@/types/jira';

export async function fetchJiraIssues(config: AnalysisConfig): Promise<JiraIssue[]> {
    // Desabilitar verificação de SSL estrita para redes corporativas
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

    const { jiraUrl, email, token, projectKey } = config;
    // Remove trailing slash safely
    const baseUrl = jiraUrl.endsWith("/") ? jiraUrl.slice(0, -1) : jiraUrl;

    let endpoints = [
        `${baseUrl}/rest/api/2/search`,
        `${baseUrl}/rest/api/3/search`
    ];

    // Build JQL with Filters - STRICTLY ALIGNED WITH USER
    const parts = [`project = "${projectKey}"`];

    // Date Filters (Updated Range)
    if (config.startDate) {
        parts.push(`updated >= "${config.startDate} 00:00"`);
    } else {
        parts.push(`updated >= -30d`);
    }

    if (config.endDate) {
        parts.push(`updated <= "${config.endDate} 23:59"`);
    }

    // Team Filter
    if (config.team && config.team.trim() !== "") {
        parts.push(`"Team" = "${config.team}"`);
    }

    const jql = parts.join(" AND ") + " ORDER BY updated DESC";

    // Fields: Added aggregatetimespent and customfield_12318
    const params = `?jql=${encodeURIComponent(jql)}&maxResults=100&fields=summary,status,issuetype,created,updated,resolutiondate,customfield_12318,priority,assignee,parent,timespent,aggregatetimespent`;

    let lastError: any;

    for (const apiBase of endpoints) {
        const url = `${apiBase}${params}`;
        console.log(`[JiraAPI] Conectando: ${url}`);

        try {
            const headers: any = {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            };

            if (email && token) {
                headers['Authorization'] = `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
            } else if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: 'GET',
                headers,
                cache: 'no-store'
            });

            if (response.ok) {
                const data = await response.json();

                if (!data.issues) {
                    throw new Error("Resposta inválida do Jira.");
                }

                return data.issues.map((issue: any) => ({
                    id: issue.id,
                    key: issue.key,
                    fields: {
                        summary: issue.fields.summary,
                        status: {
                            name: issue.fields.status.name,
                            statusCategory: issue.fields.status.statusCategory
                        },
                        issuetype: { name: issue.fields.issuetype.name },
                        created: issue.fields.created,
                        updated: issue.fields.updated,
                        resolutiondate: issue.fields.resolutiondate,
                        customfield_12318: issue.fields.customfield_12318,
                        assignee: issue.fields.assignee,
                        // Prioritize aggregate (includes subtasks) then task own time
                        timespent: issue.fields.aggregatetimespent || issue.fields.timespent || 0
                    }
                }));
            }

            const errorText = await response.text();
            console.error(`Status ${response.status}: ${errorText}`);
            lastError = new Error(`Jira Erro ${response.status}: ${errorText.substring(0, 100)}`);

        } catch (e: any) {
            console.error(e);
            lastError = e;
        }
    }

    throw lastError || new Error("Falha na conexão Jira.");
}
