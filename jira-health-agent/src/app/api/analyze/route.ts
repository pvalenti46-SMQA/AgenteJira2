import { NextRequest, NextResponse } from 'next/server';
import { AnalysisConfig, HealthReport, ModuleResult } from '@/types/jira';
import { fetchJiraIssues } from '@/lib/jira-api';
import { AgileAnalyzer } from '@/lib/analyzer';

export async function POST(req: NextRequest) {
    try {
        const config: AnalysisConfig = await req.json();

        if (!config.jiraUrl || !config.token || !config.projectKey) {
            return NextResponse.json(
                { error: 'Configurações incompletas (URL, Token ou Projeto faltando).' },
                { status: 400 }
            );
        }

        // 1. Fetch Data
        const issues = await fetchJiraIssues(config);

        if (issues.length === 0) {
            return NextResponse.json(
                { message: 'Nenhum item encontrado para o período/filtro selecionado.' },
                { status: 200 } // Not an error, just empty
            );
        }

        // 2. Analyze
        const analyzer = new AgileAnalyzer(config, issues);
        const moduleResults = analyzer.runAnalysis();
        const logs = analyzer.getLogs();

        // 3. Determine Overall Health
        let redCount = 0;
        let yellowCount = 0;

        moduleResults.forEach(m => {
            if (m.status === 'RED') redCount++;
            if (m.status === 'YELLOW') yellowCount++;
        });

        let overallStatus: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';
        if (redCount >= 3) overallStatus = 'RED';
        else if (redCount > 0 || yellowCount > 2) overallStatus = 'YELLOW'; // Regra customizável

        const report: HealthReport = {
            timestamp: new Date().toISOString(),
            overallStatus,
            modules: moduleResults,
            logs
        };

        return NextResponse.json(report);

    } catch (error: any) {
        console.error("API Error:", error);
        return NextResponse.json(
            { error: error.message || 'Erro interno no servidor.' },
            { status: 500 }
        );
    }
}
