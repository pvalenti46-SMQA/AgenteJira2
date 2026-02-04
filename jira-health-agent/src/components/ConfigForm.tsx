"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AnalysisConfig } from "@/types/jira";
import { Save, Key, Filter, CalendarCheck2 } from "lucide-react";
import { DEFAULT_STATUS_DEFINITIONS } from "@/lib/constants";

interface ConfigFormProps {
    onSave: (config: AnalysisConfig) => void;
    initialConfig?: Partial<AnalysisConfig>;
}

export default function ConfigForm({ onSave, initialConfig }: ConfigFormProps) {
    // Inicialização com Fallback para DEFAULT_STATUS_DEFINITIONS se não houver salvo
    const [formData, setFormData] = useState<AnalysisConfig>({
        jiraUrl: "",
        email: "",
        token: "",
        projectKey: "",
        team: "",
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
        statusMapping: {
            todo: initialConfig?.statusMapping?.todo ?? DEFAULT_STATUS_DEFINITIONS.PRE_DEV,
            inprogress: initialConfig?.statusMapping?.inprogress ?? DEFAULT_STATUS_DEFINITIONS.DEV,
            review: initialConfig?.statusMapping?.review ?? DEFAULT_STATUS_DEFINITIONS.POTENTIAL,
            done: initialConfig?.statusMapping?.done ?? DEFAULT_STATUS_DEFINITIONS.ACTIVATED
        },
        ...initialConfig
    } as AnalysisConfig);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleMappingChange = (key: keyof AnalysisConfig['statusMapping'], value: string) => {
        const arrayValues = value.split(',').map(s => s.trim()).filter(s => s !== "");
        setFormData(prev => ({
            ...prev,
            statusMapping: {
                ...prev.statusMapping,
                [key]: arrayValues
            }
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    // Classe para garantir texto escuro e legível
    const inputClass = "bg-white text-slate-900 border-slate-300 focus:border-red-500 focus:ring-red-200 placeholder:text-slate-400";
    const textAreaClass = "w-full min-h-[80px] text-xs bg-white text-slate-900 border-slate-300 focus:border-red-500 focus:ring-red-200 rounded-md p-2";

    return (
        <div className="grid gap-6">
            {/* Credenciais */}
            <Card className="bg-white border-slate-200 shadow-card">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
                    <CardTitle className="flex items-center gap-2 text-slate-800 text-base">
                        <Key className="w-4 h-4 text-red-600" />
                        Credenciais de Acesso
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Campo URL Removido conforme solicitação (Hardcoded no sistema) */}

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Usuário</label>
                            <Input
                                name="email"
                                className={inputClass}
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Ex: joao.silva"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Senha</label>
                            <Input
                                name="token"
                                type="password"
                                className={inputClass}
                                value={formData.token}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                        </div>
                        <p className="col-span-2 text-[10px] text-slate-400 italic">
                            * Conectando automaticamente a: https://jira.bradesco.com.br:8443/
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Filtros */}
            <Card className="bg-white border-slate-200 shadow-card">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-3">
                    <CardTitle className="flex items-center gap-2 text-slate-800 text-base">
                        <Filter className="w-4 h-4 text-red-600" />
                        Filtros da Análise
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Chave do Projeto</label>
                            <Input
                                name="projectKey"
                                className={`${inputClass} font-mono`}
                                value={formData.projectKey}
                                onChange={handleChange}
                                placeholder="EX: CRM"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Time (Opcional)</label>
                            <Input
                                name="team"
                                className={inputClass}
                                value={formData.team || ''}
                                onChange={handleChange}
                                placeholder="Nome do Time/Squad"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                                <CalendarCheck2 className="w-3 h-3" /> Data Início
                            </label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    name="startDate"
                                    className={`${inputClass} pl-3 h-11 text-slate-900 font-medium`}
                                    value={formData.startDate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1 flex items-center gap-1">
                                <CalendarCheck2 className="w-3 h-3" /> Data Fim
                            </label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    name="endDate"
                                    className={`${inputClass} pl-3 h-11 text-slate-900 font-medium`}
                                    value={formData.endDate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="font-semibold mb-4 text-xs text-slate-800 uppercase tracking-wide flex items-center gap-2">
                            Mapeamento de Status (Separar por vírgula):
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-slate-400"></span> Pré-Desenv (Todo)
                                </label>
                                <textarea
                                    className={textAreaClass}
                                    value={formData.statusMapping.todo.join(', ')}
                                    onChange={(e) => handleMappingChange('todo', e.target.value)}
                                    placeholder="Ex: Backlog, Selected for Development..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500"></span> Em Execução (Doing)
                                </label>
                                <textarea
                                    className={textAreaClass}
                                    value={formData.statusMapping.inprogress.join(', ')}
                                    onChange={(e) => handleMappingChange('inprogress', e.target.value)}
                                    placeholder="Ex: In Progress, Em Desenvolvimento..."
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-amber-500"></span> Potencial / Review (HML)
                                </label>
                                <textarea
                                    className={textAreaClass}
                                    value={formData.statusMapping.review.join(', ')}
                                    onChange={(e) => handleMappingChange('review', e.target.value)}
                                    placeholder="Ex: UAT, Homolog... "
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Entregue (Done)
                                </label>
                                <textarea
                                    className={textAreaClass}
                                    value={formData.statusMapping.done.join(', ')}
                                    onChange={(e) => handleMappingChange('done', e.target.value)}
                                    placeholder="Ex: Done, Closed, Production..."
                                />
                            </div>
                        </div>
                    </div>

                </CardContent>
            </Card>

            <Button size="lg" className="w-full md:w-auto self-end bg-red-600 hover:bg-red-700 text-white shadow-md transition-all font-semibold" onClick={handleSubmit}>
                <Save className="w-4 h-4 mr-2" />
                Salvar e Rodar Análise
            </Button>
        </div>
    );
}
