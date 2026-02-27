export interface ResumenDatos {
    ventasHoy: number;
    variacionPorcentual: number;
    conciliacion: {
        verificados: number;
        total: number;
        porcentaje: number;
    };
    alertas24h: number;
}

export interface DistribucionBanco {
    banco: 'Yape' | 'Plin' | 'BBVA' | string;
    monto: number;
    porcentaje: number;
}

export type EstadoMovimiento = 'INFO' | 'WARNING' | 'ERROR';

export interface Movimiento {
    fecha: string;
    receptor: string;
    monto: number;
    operacion: string;
    banco: 'Yape' | 'Plin' | 'BBVA' | string;
    estado: EstadoMovimiento;
    operacionId: string;
}

export interface DashboardResponse {
    resumen: ResumenDatos;
    distribucionBancos: DistribucionBanco[];
    movimientos: Movimiento[];
}
