import { useState, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
    Search,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Loader2,
    Filter
} from 'lucide-react';
import { approvePayment } from '../../services/api';
import type { Movimiento, EstadoMovimiento } from '../../types';
import { cn } from '../ui/Skeleton';

interface TransactionsTableProps {
    transactions: Movimiento[];
    token: string;
}

const STATE_CONFIG: Record<EstadoMovimiento, { icon: any; color: string; label: string; bg: string }> = {
    INFO: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10', label: 'Verificado' },
    WARNING: { icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Revisión Manual' },
    ERROR: { icon: XCircle, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Rechazado' },
};

const BANK_BADGES: Record<string, string> = {
    Yape: 'bg-[#4CAF50]/10 text-[#4CAF50]',
    Plin: 'bg-[#2196F3]/10 text-[#2196F3]',
    BBVA: 'bg-[#FF9800]/10 text-[#FF9800]',
};

export function TransactionsTable({ transactions, token }: TransactionsTableProps) {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStates, setSelectedStates] = useState<Set<EstadoMovimiento>>(new Set());
    const [selectedBank, setSelectedBank] = useState<string>('Todos');

    const { mutate: handleApprove, isPending, variables } = useMutation({
        mutationFn: (operacionId: string) => approvePayment(token, operacionId),
        onMutate: async (operacionId) => {
            // Optimistic Update
            await queryClient.cancelQueries({ queryKey: ['dashboardData'] });
            const previousData = queryClient.getQueryData(['dashboardData', token]);

            queryClient.setQueryData(['dashboardData', token], (old: any) => {
                if (!old) return old;
                return {
                    ...old,
                    movimientos: old.movimientos.map((m: Movimiento) =>
                        m.operacionId === operacionId ? { ...m, estado: 'INFO' } : m
                    )
                };
            });

            return { previousData };
        },
        onError: (err, _variables, context) => {
            // Revert optimistic update on error
            if (context?.previousData) {
                queryClient.setQueryData(['dashboardData', token], context.previousData);
            }
            alert(`Error al aprobar: ${err.message}`);
        },
        onSettled: () => {
            // Background refetch to ensure sync
            queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
        },
    });

    const filteredTransactions = useMemo(() => {
        return transactions.filter(t => {
            const matchSearch = t.receptor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                t.operacion.toLowerCase().includes(searchTerm.toLowerCase());
            const matchState = selectedStates.size === 0 || selectedStates.has(t.estado);
            const matchBank = selectedBank === 'Todos' || t.banco === selectedBank;
            return matchSearch && matchState && matchBank;
        });
    }, [transactions, searchTerm, selectedStates, selectedBank]);

    const toggleStateFilter = (state: EstadoMovimiento) => {
        const next = new Set(selectedStates);
        if (next.has(state)) next.delete(state);
        else next.add(state);
        setSelectedStates(next);
    };

    return (
        <div className="glass-panel rounded-2xl overflow-hidden flex flex-col">
            {/* Filters Header */}
            <div className="p-4 border-b border-border/40 flex flex-col md:flex-row gap-4 items-center justify-between bg-background/50">

                {/* Search */}
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Buscar por receptor u operación..."
                        className="w-full pl-9 pr-4 py-2 bg-secondary border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                    {/* State Toggles */}
                    <div className="flex bg-secondary p-1 rounded-xl">
                        {(Object.keys(STATE_CONFIG) as EstadoMovimiento[]).map(state => {
                            const config = STATE_CONFIG[state];
                            const isSelected = selectedStates.has(state);
                            return (
                                <button
                                    key={state}
                                    onClick={() => toggleStateFilter(state)}
                                    className={cn(
                                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5",
                                        isSelected ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <config.icon className={cn("w-3.5 h-3.5", config.color)} />
                                    <span className="hidden sm:inline">{config.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Bank Select */}
                    <div className="relative">
                        <select
                            className="appearance-none pl-3 pr-8 py-2 bg-secondary border border-border rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                        >
                            <option value="Todos">Todos los bancos</option>
                            {['Yape', 'Plin', 'BBVA'].map(b => (
                                <option key={b} value={b}>{b}</option>
                            ))}
                        </select>
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Table Container - Horizontal Scroll for Mobile */}
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                        <tr>
                            <th className="px-6 py-4 font-medium">Fecha</th>
                            <th className="px-6 py-4 font-medium">Receptor</th>
                            <th className="px-6 py-4 font-medium">Operación</th>
                            <th className="px-6 py-4 font-medium text-right">Monto</th>
                            <th className="px-6 py-4 font-medium text-center">Estado</th>
                            <th className="px-6 py-4 font-medium text-center">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        {filteredTransactions.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                    No se encontraron movimientos.
                                </td>
                            </tr>
                        ) : (
                            filteredTransactions.map((tx) => {
                                const stateConfig = STATE_CONFIG[tx.estado];
                                const StateIcon = stateConfig.icon;
                                const isApproving = isPending && variables === tx.operacionId;

                                return (
                                    <tr key={tx.operacionId} className="hover:bg-secondary/20 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-foreground">
                                                    {format(new Date(tx.fecha), "dd/MM/yyyy")}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {format(new Date(tx.fecha), "HH:mm")}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-medium max-w-[150px] sm:max-w-none truncate block">
                                                {tx.receptor}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={cn(
                                                "px-2.5 py-1 rounded-md text-xs font-semibold tracking-wider",
                                                BANK_BADGES[tx.banco] || "bg-secondary text-muted-foreground"
                                            )}>
                                                {tx.operacion}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-semibold">
                                            S/ {tx.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center">
                                                <span className={cn(
                                                    "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-transparent",
                                                    stateConfig.bg, stateConfig.color,
                                                    "border-current/10"
                                                )}>
                                                    <StateIcon className="w-3.5 h-3.5" />
                                                    {stateConfig.label}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {tx.estado === 'WARNING' && (
                                                <button
                                                    onClick={() => handleApprove(tx.operacionId)}
                                                    disabled={isApproving}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium rounded-lg transition-colors focus:ring-2 focus:ring-primary/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {isApproving ? (
                                                        <>
                                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                            Procesando...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                                            Aprobar
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
