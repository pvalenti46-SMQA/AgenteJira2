import { JiraIssue, AnalysisConfig, ModuleResult } from '@/types/jira';
import { DEFAULT_STATUS_DEFINITIONS } from './constants';

export class AgileAnalyzer {
    private config: AnalysisConfig;
    private issues: JiraIssue[];
    private logs: string[] = [];

    constructor(config: AnalysisConfig, issues: JiraIssue[]) {
        this.config = config;
        this.issues = issues;
    }

    private log(message: string) {
        this.logs.push(`[${new Date().toLocaleTimeString()}] ${message}`);
    }

    public getLogs() {
        return this.logs;
    }

    private normalizeStatus(status: string): string {
        return status.trim().toLowerCase();
    }

    private getStatusCategory(statusName: string): 'todo' | 'inprogress' | 'review' | 'done' | 'unknown' {
        const s = this.normalizeStatus(statusName);

        // Use mapping from Config if available (and has items), otherwise use Defaults
        const mapping = this.config.statusMapping;
        const hasCustomMapping = mapping && (mapping.todo?.length > 0 || mapping.inprogress?.length > 0);

        const todoList = hasCustomMapping ? mapping.todo : DEFAULT_STATUS_DEFINITIONS.PRE_DEV;
        const inProgressList = hasCustomMapping ? mapping.inprogress : DEFAULT_STATUS_DEFINITIONS.DEV;
        const reviewList = hasCustomMapping ? mapping.review : DEFAULT_STATUS_DEFINITIONS.POTENTIAL;
        const doneList = hasCustomMapping ? mapping.done : DEFAULT_STATUS_DEFINITIONS.ACTIVATED;

        if (todoList.some(x => this.normalizeStatus(x) === s)) return 'todo';
        if (inProgressList.some(x => this.normalizeStatus(x) === s)) return 'inprogress';
        if (reviewList.some(x => this.normalizeStatus(x) === s)) return 'review';
        if (doneList.some(x => this.normalizeStatus(x) === s)) return 'done';

        return 'unknown';
    }

    public runAnalysis(): ModuleResult[] {
        this.log(`Iniciando análise com ${this.issues.length} itens...`);
        const results: ModuleResult[] = [];

        const valueMetrics = this.calculateValueMetrics();

        results.push(this.analyzeFlow());
        results.push(this.analyzeValue(valueMetrics));
        results.push(this.analyzeQuality());
        results.push(this.analyzeRisks());
        results.push(this.analyzeCorporateProductivity(valueMetrics));

        return results;
    }

    private calculateValueMetrics() {
        let potentialAPF = 0;
        let activatedAPF = 0;
        let potentialCount = 0;
        let activatedCount = 0;

        // A Query JQL já filtrou os itens pelo range de data de atualização.
        // Portanto, todos os itens presentes aqui são pertinentes ao período.
        this.issues.forEach(issue => {
            const pointsRaw = issue.fields.customfield_12318;
            const points = (pointsRaw && typeof pointsRaw === 'number') ? pointsRaw : 0;
            const cat = this.getStatusCategory(issue.fields.status.name);

            if (cat === 'review') {
                potentialAPF += points;
                potentialCount++;
            } else if (cat === 'done') {
                // Itens Ativados/Produção que foram atualizados no período.
                activatedAPF += points;
                activatedCount++;
            }
        });

        return { potentialAPF, activatedAPF, potentialCount, activatedCount };
    }

    private analyzeFlow(): ModuleResult {
        this.log("Analisando Fluxo...");
        const counts = { preDev: 0, dev: 0, potential: 0, activated: 0 };

        this.issues.forEach(issue => {
            const cat = this.getStatusCategory(issue.fields.status.name);
            if (cat === 'todo') counts.preDev++;
            else if (cat === 'inprogress') counts.dev++;
            else if (cat === 'review') counts.potential++;
            else if (cat === 'done') counts.activated++;
        });

        const phases = [
            { name: 'Pré-Desenv', count: counts.preDev },
            { name: 'Desenvolvimento', count: counts.dev },
            { name: 'Potencial (HML)', count: counts.potential }
        ];
        const bottleneck = phases.reduce((max, curr) => curr.count > max.count ? curr : max, phases[0]);

        return {
            moduleId: 'A',
            name: 'Análise de Fluxo',
            status: bottleneck.count > 10 ? 'YELLOW' : 'GREEN',
            metrics: {
                'Pré-Desenv': counts.preDev,
                'Desenvolvimento': counts.dev,
                'Potencial (Review)': counts.potential,
                'Prod/Ativados (Total)': counts.activated
            },
            issues: [],
            recommendation: `Maior concentração em ${bottleneck.name}.`
        };
    }

    private analyzeValue(metrics: { potentialAPF: number, activatedAPF: number, potentialCount: number, activatedCount: number }): ModuleResult {
        const { potentialAPF, activatedAPF, potentialCount, activatedCount } = metrics;
        const isStalled = potentialAPF > 0 && activatedAPF === 0;

        return {
            moduleId: 'B',
            name: 'Métricas de Valor (APF)',
            status: isStalled ? 'RED' : 'GREEN',
            metrics: {
                'APF Ativada (Período)': activatedAPF.toFixed(2),
                'APF Potencial': potentialAPF.toFixed(2),
                'Itens Ativados (Período)': activatedCount,
                'Itens Potenciais': potentialCount
            },
            issues: [],
            recommendation: isStalled ? "Nenhum ponto ativado no período." : "Entrega de valor registrada."
        };
    }

    private analyzeCorporateProductivity(metrics: { potentialAPF: number, activatedAPF: number }): ModuleResult {
        this.log("Calculando Produtividade Corporativa...");

        let totalSeconds = 0;
        this.issues.forEach(i => totalSeconds += (i.fields.timespent || 0));
        const totalHours = totalSeconds / 3600;

        const prodActivated = metrics.activatedAPF > 0 ? (totalHours / metrics.activatedAPF) : 0;
        const target = 41;
        const isBad = prodActivated > target;

        return {
            moduleId: 'CORP',
            name: 'Produtividade Corporativa',
            status: isBad ? 'RED' : 'GREEN',
            metrics: {
                'Total Horas (Σ)': totalHours.toFixed(1) + 'h',
                'Produtividade Real': prodActivated > 0 ? `${prodActivated.toFixed(2)} h/PF` : 'N/A',
                'Meta Corp': '<= 41.00 h/PF'
            },
            issues: [],
            recommendation: isBad
                ? `Produtividade de ${prodActivated.toFixed(2)}h/PF acima da meta.`
                : "Produtividade dentro da meta."
        };
    }

    private analyzeQuality(): ModuleResult {
        const bugs = this.issues.filter(i => i.fields.issuetype?.name.toLowerCase() === 'bug');
        const bugsOpen = bugs.filter(b => this.getStatusCategory(b.fields.status.name) !== 'done');
        return {
            moduleId: 'C', name: 'Qualidade', status: bugsOpen.length > 0 ? 'YELLOW' : 'GREEN',
            metrics: { 'Bugs Abertos': bugsOpen.length }, issues: bugsOpen, recommendation: "Monitorar qualidade."
        };
    }

    private analyzeRisks(): ModuleResult {
        return { moduleId: 'D', name: 'Riscos', status: 'GREEN', metrics: {}, issues: [], recommendation: "OK" };
    }

    private analyzeGovernance(): ModuleResult {
        return { moduleId: 'E', name: 'Governança', status: 'GREEN', metrics: {}, issues: [], recommendation: "OK" };
    }
}
