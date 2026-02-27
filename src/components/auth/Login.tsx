import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { ShieldCheck, BarChart3, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LoginProps {
    onLoginSuccess: (token: string) => void;
}

export const Login = ({ onLoginSuccess }: LoginProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = useGoogleLogin({
        onSuccess: (codeResponse) => {
            setIsLoading(false);
            onLoginSuccess(codeResponse.access_token);
        },
        onError: (error) => {
            setIsLoading(false);
            setError('Error al iniciar sesión con Google.');
            console.error('Login Failed:', error);
        },
        onNonOAuthError: () => {
            setIsLoading(false);
        }
    });

    return (
        <div className="min-h-screen flex bg-background text-foreground">

            {/* Left side: Form */}
            <div className="flex-1 flex flex-col relative px-4 sm:px-6 lg:flex-none lg:w-[480px] xl:w-[560px] bg-background">

                {/* Header / Logo */}
                <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                        <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
                            F
                        </div>
                        FinBoard
                    </div>
                </div>

                {/* Login Form Container */}
                <div className="flex-1 flex flex-col justify-center px-4 sm:px-12 w-full max-w-sm mx-auto">
                    <div className="mb-10">
                        <h1 className="text-3xl font-semibold tracking-tight mb-3">Iniciar sesión</h1>
                        <p className="text-muted-foreground text-sm">
                            Accede a tu panel financiero para gestionar conciliaciones y operaciones digitales de manera centralizada.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {error && (
                            <div className="p-4 text-sm text-destructive-foreground bg-destructive/10 rounded-xl border border-destructive/20 flex items-start gap-3">
                                <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p>{error}</p>
                            </div>
                        )}

                        <button
                            onClick={() => {
                                setIsLoading(true);
                                setError(null);
                                login();
                            }}
                            disabled={isLoading}
                            className="w-full relative flex items-center justify-center gap-3 bg-white text-black hover:bg-gray-50 border border-gray-200 py-3.5 px-4 rounded-xl font-medium transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                        >
                            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                            <span>{isLoading ? 'Conectando con Google...' : 'Continuar con Google'}</span>
                        </button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-border/50"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-3 bg-background text-muted-foreground text-xs uppercase tracking-wider font-medium">
                                    Uso exclusivo corporativo
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 sm:p-8 text-sm text-muted-foreground">
                    <p>© {new Date().getFullYear()} FinBoard. Todos los derechos reservados.</p>
                </div>
            </div>

            {/* Right side: Image / Marketing (hidden on mobile) */}
            <div className="hidden lg:flex flex-1 bg-secondary/30 border-l border-border/40 relative overflow-hidden items-center justify-center p-12">
                {/* Abstract background elements */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10"></div>
                <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-primary/20 rounded-full blur-3xl opacity-50 mix-blend-screen"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl opacity-50 mix-blend-screen"></div>

                <div className="max-w-xl relative z-10 w-full">
                    <div className="glass-panel p-10 rounded-3xl border border-border/50 shadow-2xl backdrop-blur-xl bg-background/40">
                        <h2 className="text-3xl font-bold tracking-tight mb-6 leading-tight">
                            Control total sobre tus ingresos digitales en tiempo real.
                        </h2>

                        <div className="space-y-6">
                            <div className="flex gap-4 items-start">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                                    <BarChart3 className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg mb-1">Métricas Unificadas</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        Visualiza Yape, Plin y transferencias BBVA en un solo dashboard con actualizaciones al instante.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center flex-shrink-0">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg mb-1">Conciliación Veloz</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        Verifica pagos con un clic y mantén el registro de estado sincronizado con tu sistema.
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4 items-start">
                                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg mb-1">Alertas Automáticas</h3>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        Identifica pagos pendientes o montos observados fácilmente para revisión manual prioritaria.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-border/50 flex items-center justify-between">
                            <div className="flex -space-x-3">
                                <div className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center text-xs font-bold text-muted-foreground">U</div>
                                <div className="w-10 h-10 rounded-full bg-primary border-2 border-background flex items-center justify-center text-xs font-bold text-primary-foreground">M</div>
                                <div className="w-10 h-10 rounded-full bg-emerald-500 border-2 border-background flex items-center justify-center text-xs font-bold text-white">G</div>
                            </div>
                            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
                                Ver documentación
                                <ArrowRight className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
