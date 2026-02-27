import type { DashboardResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
        this.name = 'ApiError';
    }
}

// Function to handle retries implicitly by using react-query's retry mechanism
export const fetchDashboardData = async (token: string): Promise<DashboardResponse> => {
    // If no webhook URL is provided in env, return mock data for development
    if (!API_BASE_URL || API_BASE_URL.includes('tu-n8n.cloud')) {
        console.warn('Using mock data because VITE_N8N_WEBHOOK_URL is not set or is the default value.');
        return getMockData();
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    try {
        const response = await fetch(`${API_BASE_URL}/datos-dashboard?token=${token}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            if (response.status === 401) {
                throw new ApiError(401, 'Token expirado o inválido');
            }
            throw new ApiError(response.status, `Error al obtener datos: ${response.statusText}`);
        }

        return await response.json();
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new ApiError(408, 'El servidor tardó demasiado en responder (Timeout)');
        }
        throw error;
    }
};

export const approvePayment = async (token: string, operacionId: string): Promise<void> => {
    if (!API_BASE_URL || API_BASE_URL.includes('tu-n8n.cloud')) {
        // Mock approval
        return new Promise(resolve => setTimeout(resolve, 800));
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const response = await fetch(`${API_BASE_URL}/aprobar-pago`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ operacionId, accion: 'aprobar' }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new ApiError(response.status, 'Error al aprobar el pago');
        }
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            throw new ApiError(408, 'Timeout al intentar aprobar el pago');
        }
        throw error;
    }
};

// Mock Data Generator
function getMockData(): Promise<DashboardResponse> {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                resumen: {
                    ventasHoy: 1250.50,
                    variacionPorcentual: 12.5,
                    conciliacion: {
                        verificados: 45,
                        total: 50,
                        porcentaje: 90
                    },
                    alertas24h: 2
                },
                distribucionBancos: [
                    { banco: "Yape", monto: 8500, porcentaje: 45 },
                    { banco: "Plin", monto: 6200, porcentaje: 33 },
                    { banco: "BBVA", monto: 4100, porcentaje: 22 }
                ],
                movimientos: [
                    {
                        fecha: new Date().toISOString(),
                        receptor: "Juan Pérez",
                        monto: 150.00,
                        operacion: "YAPE-1234",
                        banco: "Yape",
                        estado: "INFO",
                        operacionId: "yape_123456"
                    },
                    {
                        fecha: new Date(Date.now() - 3600000).toISOString(),
                        receptor: "María García",
                        monto: 85.50,
                        operacion: "PLIN-9876",
                        banco: "Plin",
                        estado: "WARNING",
                        operacionId: "plin_987654"
                    },
                    {
                        fecha: new Date(Date.now() - 7200000).toISOString(),
                        receptor: "Carlos López",
                        monto: 320.00,
                        operacion: "BBVA-5544",
                        banco: "BBVA",
                        estado: "ERROR",
                        operacionId: "bbva_554433"
                    }
                ]
            });
        }, 1000);
    });
}
