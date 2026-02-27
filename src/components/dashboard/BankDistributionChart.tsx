import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import type { DistribucionBanco } from '../../types';

interface BankDistributionChartProps {
    data: DistribucionBanco[];
    onBankSelect?: (banco: string | null) => void;
    selectedBank?: string | null;
}

const BANK_COLORS: Record<string, string> = {
    Yape: '#4CAF50',
    Plin: '#2196F3',
    BBVA: '#FF9800',
    Otros: '#9E9E9E',
};

export function BankDistributionChart({ data, onBankSelect, selectedBank }: BankDistributionChartProps) {
    const chartData = useMemo(() => {
        return data.map(item => ({
            ...item,
            color: BANK_COLORS[item.banco] || BANK_COLORS.Otros,
        }));
    }, [data]);

    const handlePieClick = (entry: any) => {
        if (onBankSelect) {
            if (selectedBank === entry.banco) {
                onBankSelect(null); // Deselect
            } else {
                onBankSelect(entry.banco);
            }
        }
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="glass-panel p-3 rounded-xl border border-border/50 shadow-xl">
                    <p className="font-semibold text-foreground mb-1">{data.banco}</p>
                    <div className="flex gap-4 text-sm">
                        <span className="text-muted-foreground">Monto:</span>
                        <span className="font-medium">S/ {data.monto.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex gap-4 text-sm mt-1">
                        <span className="text-muted-foreground">Participación:</span>
                        <span className="font-medium text-emerald-500">{data.porcentaje}%</span>
                    </div>
                </div>
            );
        }
        return null;
    };

    if (!data || data.length === 0) {
        return (
            <div className="glass-panel rounded-2xl p-6 h-[300px] flex items-center justify-center">
                <p className="text-muted-foreground">No hay datos de distribución</p>
            </div>
        );
    }

    return (
        <div className="glass-panel rounded-2xl p-6 flex flex-col h-full">
            <h3 className="text-lg font-semibold mb-6 tracking-tight">Distribución por Banco</h3>

            <div className="flex-1 relative min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="monto"
                            onClick={handlePieClick}
                            className="cursor-pointer focus:outline-none"
                        >
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.color}
                                    opacity={selectedBank ? (selectedBank === entry.banco ? 1 : 0.4) : 1}
                                    className="transition-opacity duration-300"
                                />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap justify-center gap-4">
                {chartData.map((entry) => (
                    <button
                        key={entry.banco}
                        onClick={() => handlePieClick(entry)}
                        className="flex items-center gap-2 group transition-opacity"
                        style={{ opacity: selectedBank ? (selectedBank === entry.banco ? 1 : 0.4) : 1 }}
                    >
                        <div
                            className="w-3 h-3 rounded-full shadow-sm"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-sm font-medium group-hover:text-foreground text-muted-foreground transition-colors">
                            {entry.banco}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}
