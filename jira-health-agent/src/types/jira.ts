export interface JiraIssue {
    id: string;
    key: string;
    fields: {
        summary: string;
        status: {
            name: string;
            statusCategory: {
                name: string;
            };
        };
        issuetype: {
            name: string;
        };
        created: string;
        updated: string;
        resolutiondate: string | null;
        customfield_12318?: number; // PF (Métricas - Bradesco)
        flagged?: boolean;
        parent?: {
            key: string;
            fields: {
                status: {
                    name: string;
                }
            }
        };
        assignee: {
            displayName: string;
        } | null;
        timespent?: number;
    };
}

export interface AnalysisConfig {
    jiraUrl: string;
    email: string;
    token: string;
    projectKey: string;
    team?: string;
    startDate?: string;
    endDate?: string;
    statusMapping: {
        todo: string[];
        inprogress: string[];
        review: string[];
        done: string[];
    };
    fieldMapping?: {
        storyPoints?: string;
        flagged?: string;
    }
}

export interface ModuleResult {
    moduleId: string;
    name: string;
    status: 'GREEN' | 'YELLOW' | 'RED';
    metrics: Record<string, number | string>;
    issues: JiraIssue[];
    recommendation: string;
}

export interface HealthReport {
    timestamp: string;
    overallStatus: 'GREEN' | 'YELLOW' | 'RED';
    modules: ModuleResult[];
    logs: string[];
}
