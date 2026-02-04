"use client";

import { HealthReport, ModuleResult } from "@/types/jira";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    Activity,
    AlertTriangle,
    CheckCircle2,
    TrendingUp,
    Bug,
    ShieldAlert,
    ClipboardCheck,
    RefreshCcw,
    BarChart2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Inline Badge component for Corporate Style
function StatusBadge({ status }: { status: 'GREEN' | 'YELLOW' | 'RED' }) {
    const styles = {
        GREEN: "bg-emerald-100 text-emerald-700 border-emerald-200",
        YELLOW: "bg-amber-100 text-amber-700 border-amber-200",
        RED: "bg-red-100 text-red-700 border-red-200",
    };

    const labels = {
        GREEN: "Saudável",
        YELLOW: "Atenção",
        RED: "Crítico",
    };

    return (
        <span className={cn("px-2.5 py-0.5 rounded text-xs font-semibold border", styles[status])}>
            {labels[status]}
        </span>
    );
}

const MODULE_ICONS: Record<string, any> = {
    'A': Activity,
    'B': TrendingUp,
    'C': Bug,
    'D_E': ShieldAlert,
    'F_G': ClipboardCheck
};

interface DashboardProps {
    report: HealthReport | null;
    loading: boolean;
    onRefresh: () => void;
}

export default function HealthDashboard({ report, loading, onRefresh }: DashboardProps) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 bg-white rounded-xl border border-slate-200 shadow-sm p-8">
                <RefreshCcw className="w-10 h-10 animate-spin text-red-600" />
                <p className="text-slate-500 font-medium">Analisando dados do Jira...</p>
            </div>
        );
    }

    if (!report) {
        return <div className="p-10 text-center text-slate-500 bg-white rounded-xl border border-slate-200">Nenhum relatório gerado ainda.</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Executivo - Light Mode */}
            <div className="flex flex-col md:flex-row gap-6 items-center justify-between p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className={cn(
                        "w-16 h-16 rounded-full flex items-center justify-center border-4",
                        report.overallStatus === 'GREEN' ? "bg-emerald-50 border-emerald-100" :
                            report.overallStatus === 'YELLOW' ? "bg-amber-50 border-amber-100" :
                                "bg-red-50 border-red-100"
                    )}>
                        {report.overallStatus === 'GREEN' ? <CheckCircle2 className="w-8 h-8 text-emerald-600" /> :
                            <AlertTriangle className={cn("w-8 h-8", report.overallStatus === 'RED' ? "text-red-600" : "text-amber-600")} />}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Status Geral do Time</h2>
                        <p className="text-slate-500 text-sm">Atualizado em: {new Date(report.timestamp).toLocaleString()}</p>
                    </div>
                </div>
                <button
                    onClick={onRefresh}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition font-medium text-sm"
                >
                    <RefreshCcw className="w-4 h-4" />
                    Atualizar Análise
                </button>
            </div>

            {/* Grid de Módulos - Light Mode Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {report.modules.map((mod) => {
                    const Icon = MODULE_ICONS[mod.moduleId] || Activity;
                    const statusColor = mod.status === 'RED' ? 'text-red-600' : mod.status === 'YELLOW' ? 'text-amber-600' : 'text-emerald-600';
                    const borderColor = mod.status === 'RED' ? 'border-l-red-500' : mod.status === 'YELLOW' ? 'border-l-amber-500' : 'border-l-emerald-500';

                    return (
                        <Card key={mod.moduleId} className={cn(
                            "bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border-slate-200 border-l-[4px]",
                            borderColor
                        )}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-50">
                                <CardTitle className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                                    {mod.name}
                                </CardTitle>
                                <Icon className={cn("w-5 h-5", statusColor)} />
                            </CardHeader>
                            <CardContent className="pt-4">
                                <div className="mb-4 flex items-baseline justify-between">
                                    <StatusBadge status={mod.status} />
                                </div>

                                <div className="space-y-3 mb-5">
                                    {Object.entries(mod.metrics).map(([key, value]) => (
                                        <div key={key} className="flex justify-between text-sm group">
                                            <span className="text-slate-500 group-hover:text-slate-700 transition-colors">{key}</span>
                                            <span className="font-mono font-bold text-slate-800">{value}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-600 font-medium">
                                    "{mod.recommendation}"
                                </div>

                                {mod.issues.length > 0 && (
                                    <div className="mt-4 pt-3 border-t border-slate-100">
                                        <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">Itens de Atenção</p>
                                        <ul className="space-y-1.5">
                                            {mod.issues.slice(0, 3).map(issue => (
                                                <li key={issue.id} className="text-xs text-slate-600 truncate flex gap-2 items-center">
                                                    <span className="bg-slate-200 text-slate-700 px-1 py-0.5 rounded text-[10px] font-mono">{issue.key}</span>
                                                    <span className="truncate">{issue.fields.summary}</span>
                                                </li>
                                            ))}
                                            {mod.issues.length > 3 && <li className="text-xs text-slate-400 pl-1">e mais {mod.issues.length - 3} item(s)...</li>}
                                        </ul>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Logs Section - Terminal style but lighter */}
            <Card className="bg-white border-slate-200">
                <CardHeader className="py-3 border-b border-slate-100 bg-slate-50/50">
                    <CardTitle className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                        <BarChart2 className="w-3 h-3" /> Logs da Execução
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="h-40 overflow-y-auto font-mono text-xs text-slate-600 space-y-1 p-4 bg-white">
                        {report.logs.map((log, i) => (
                            <div key={i} className="border-b border-slate-50 last:border-0 pb-1 mb-1">{log}</div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
