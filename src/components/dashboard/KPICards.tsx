import type { ResumenDatos } from '../../types';
import { TrendingUp, TrendingDown, Target, Bell, DollarSign } from 'lucide-react';
import { cn } from '../ui/Skeleton';

interface KPICardsProps {
    data: ResumenDatos;
}

export function KPICards({ data }: KPICardsProps) {
    const isPositive = data.variacionPorcentual >= 0;

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Ventas Hoy */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-muted-foreground">Ventas Hoy</span>
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <DollarSign className="w-5 h-5 text-primary" />
                    </div>
                </div>
                <div>
                    <h3 className="text-2xl font-bold tracking-tight mb-1">
                        S/ {data.ventasHoy.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                    </h3>
                    <div className="flex items-center text-sm">
                        <span className={cn("flex items-center font-medium", isPositive ? "text-emerald-500" : "text-destructive")}>
                            {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                            {Math.abs(data.variacionPorcentual)}%
                        </span>
                        <span className="text-muted-foreground ml-2">vs ayer</span>
                    </div>
                </div>
            </div>

            {/* Conciliación */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-muted-foreground">Conciliación</span>
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <Target className="w-5 h-5 text-primary" />
                    </div>
                </div>
                <div>
                    <div className="flex items-end justify-between mb-2">
                        <h3 className="text-2xl font-bold tracking-tight">
                            {data.conciliacion.porcentaje}%
                        </h3>
                        <span className="text-sm text-muted-foreground mb-1">
                            {data.conciliacion.verificados}/{data.conciliacion.total}
                        </span>
                    </div>
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-500",
                                data.conciliacion.porcentaje >= 90 ? "bg-emerald-500" :
                                    data.conciliacion.porcentaje >= 70 ? "bg-amber-500" : "bg-destructive"
                            )}
                            style={{ width: `${data.conciliacion.porcentaje}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Alertas */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-muted-foreground">Alertas 24h</span>
                    <div className={cn("p-2 rounded-lg", data.alertas24h > 0 ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground")}>
                        <Bell className="w-5 h-5" />
                    </div>
                </div>
                <div>
                    <h3 className="text-2xl font-bold tracking-tight mb-1">
                        {data.alertas24h}
                    </h3>
                    <span className="text-sm text-muted-foreground">
                        {data.alertas24h > 0 ? 'Requieren revisión' : 'Todo en orden'}
                    </span>
                </div>
            </div>

            {/* Placeholder 4th Card to keep grid symmetric on desktop */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-center items-center text-center">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center mb-3">
                    <span className="text-xl">✨</span>
                </div>
                <span className="text-sm font-medium text-muted-foreground">Más insights pronto...</span>
            </div>
        </div>
    );
}
