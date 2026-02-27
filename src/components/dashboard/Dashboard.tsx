import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchDashboardData } from '../../services/api';
import { KPICards } from './KPICards';
import { BankDistributionChart } from './BankDistributionChart';
import { TransactionsTable } from './TransactionsTable';
import { KPISkeleton } from '../ui/Skeleton';

interface DashboardProps {
    token: string;
}

export const Dashboard = ({ token }: DashboardProps) => {
    const [selectedBank, setSelectedBank] = useState<string | null>(null);

    const { data, isLoading, error, refetch, isRefetching } = useQuery({
        queryKey: ['dashboardData', token],
        queryFn: () => fetchDashboardData(token),
        staleTime: 5 * 60 * 1000, // 5 minutes cache
        refetchOnWindowFocus: true,
    });

    if (isLoading) {
        return (
            <div className="space-y-6 animate-in fade-in duration-500">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <KPISkeleton />
                    <KPISkeleton />
                    <KPISkeleton />
                    <KPISkeleton />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1 h-[400px]">
                        <KPISkeleton className="h-full w-full" />
                    </div>
                    <div className="lg:col-span-2 h-[400px]">
                        <KPISkeleton className="h-full w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="p-6 bg-destructive/10 text-destructive-foreground rounded-2xl border border-destructive/20 mb-4 flex flex-col items-center justify-center text-center">
                <h3 className="text-lg font-bold mb-2">Error al cargar el dashboard</h3>
                <p className="mb-4 text-sm opacity-90">{error?.message || 'No se pudieron recuperar los datos.'}</p>
                <button
                    onClick={() => refetch()}
                    className="px-6 py-2 bg-destructive/20 hover:bg-destructive/30 rounded-xl transition-colors font-medium border border-destructive/20"
                >
                    Reintentar conexión
                </button>
            </div>
        );
    }

    // Filter transactions by selected bank from chart
    const filteredTransactions = selectedBank
        ? data.movimientos.filter(tx => tx.banco === selectedBank)
        : data.movimientos;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight">Hola, Usuario 👋</h2>
                    <p className="text-muted-foreground text-sm">Aquí tienes el resumen de tus pagos hoy.</p>
                </div>
                <div className="text-xs text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full inline-flex items-center w-fit">
                    <span className="relative flex h-2 w-2 mr-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    {isRefetching ? 'Sincronizando...' : 'Online y actualizado'}
                </div>
            </div>

            <KPICards data={data.resumen} />

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-1 h-[400px]">
                    <BankDistributionChart
                        data={data.distribucionBancos}
                        selectedBank={selectedBank}
                        onBankSelect={setSelectedBank}
                    />
                </div>
                <div className="xl:col-span-2 flex flex-col h-[400px] xl:h-auto">
                    <h3 className="text-lg font-semibold mb-3 tracking-tight">Movimientos Recientes</h3>
                    <div className="flex-1 overflow-auto rounded-2xl">
                        <TransactionsTable transactions={filteredTransactions} token={token} />
                    </div>
                </div>
            </div>
        </div>
    );
};
