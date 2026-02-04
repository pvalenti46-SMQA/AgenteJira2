"use client";

import { useState, useEffect } from 'react';
import ConfigForm from '@/components/ConfigForm';
import HealthDashboard from '@/components/HealthDashboard';
import { AnalysisConfig, HealthReport } from '@/types/jira';
import { Settings, LayoutDashboard, BarChart3, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
    const [view, setView] = useState<'config' | 'dashboard'>('config');
    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState<AnalysisConfig | null>(null);
    const [report, setReport] = useState<HealthReport | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem('jira_agent_config');
        if (saved) {
            setConfig(JSON.parse(saved));
        }
    }, []);

    const handleSaveConfig = (newConfig: AnalysisConfig) => {
        const finalConfig = {
            ...newConfig,
            jiraUrl: "https://jira.bradesco.com.br:8443/"
        };

        setConfig(finalConfig);
        localStorage.setItem('jira_agent_config', JSON.stringify(finalConfig));
        setView('dashboard');
    };

    const runHealthCheck = async () => {
        if (!config) return;
        setLoading(true);
        setReport(null);
        try {
            const res = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            const data = await res.json();
            if (!res.ok) {
                alert(data.error || "Erro ao executar health check");
            } else {
                setReport(data);
            }
        } catch (err) {
            alert("Erro de conexão com o servidor.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900 pb-20">
            {/* Enterprise Header */}
            <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="container mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-sm">
                            <BarChart3 className="text-white w-5 h-5" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-slate-900 leading-tight">Agente Jira</h1>
                            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Corporate Governance</p>
                        </div>
                    </div>

                    <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                        <Button
                            variant={view === 'dashboard' ? 'default' : 'ghost'}
                            size="sm"
                            className={view === 'dashboard' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}
                            onClick={() => setView('dashboard')}
                        >
                            <LayoutDashboard className="w-4 h-4 mr-2" />
                            Painel
                        </Button>
                        <Button
                            variant={view === 'config' ? 'default' : 'ghost'}
                            size="sm"
                            className={view === 'config' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}
                            onClick={() => setView('config')}
                        >
                            <Filter className="w-4 h-4 mr-2" />
                            Filtro
                        </Button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto max-w-7xl px-4 py-8">
                {view === 'config' ? (
                    <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="mb-6 pb-6 border-b border-slate-200">
                            <h2 className="text-2xl font-bold text-slate-800">Filtros de Análise</h2>
                            <p className="text-slate-500 mt-1">
                                Preencha as informações abaixo para iniciar a análise.
                            </p>
                        </div>
                        <ConfigForm onSave={handleSaveConfig} initialConfig={config || {}} />
                    </div>
                ) : (
                    <div className="space-y-6">
                        {!config ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-xl border border-dashed border-slate-300 shadow-sm">
                                <Settings className="w-12 h-12 text-slate-300 mb-4" />
                                <h3 className="text-lg font-semibold text-slate-900">Configuração Pendente</h3>
                                <p className="text-slate-500 mb-6 max-w-sm mx-auto">Configure a conexão com o Jira para habilitar o painel de análise.</p>
                                <Button onClick={() => setView('config')} className="bg-red-600 hover:bg-red-700 text-white">Iniciar Configuração</Button>
                            </div>
                        ) : (
                            <>
                                {!report && !loading && (
                                    <div className="flex flex-col items-center justify-center py-16 gap-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                                        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                                            <BarChart3 className="w-8 h-8 text-red-600" />
                                        </div>
                                        <h3 className="text-2xl font-semibold text-slate-900">Painel de Métricas</h3>
                                        <p className="text-slate-500 max-w-md text-center">
                                            Projeto: <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">{config.projectKey}</span>
                                        </p>
                                        <Button size="lg" onClick={runHealthCheck} className="mt-2 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 px-8">
                                            Gerar Relatório Executivo
                                        </Button>
                                    </div>
                                )}

                                {(report || loading) && (
                                    <HealthDashboard report={report} loading={loading} onRefresh={runHealthCheck} />
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
