import { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { LogIn } from 'lucide-react';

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
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="glass-panel max-w-md w-full p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <LogIn className="w-8 h-8 text-primary" />
                </div>

                <div>
                    <h1 className="text-2xl font-bold text-foreground mb-2">Bienvenido al Dashboard</h1>
                    <p className="text-muted-foreground">
                        Inicia sesión para gestionar y revisar tus pagos digitales y conciliaciones.
                    </p>
                </div>

                {error && (
                    <div className="w-full p-3 text-sm text-destructive-foreground bg-destructive/10 rounded-lg border border-destructive/20">
                        {error}
                    </div>
                )}

                <button
                    onClick={() => {
                        setIsLoading(true);
                        setError(null);
                        login();
                    }}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 bg-white text-black py-3 px-4 rounded-xl font-medium hover:bg-gray-100 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                    {isLoading ? 'Conectando...' : 'Continuar con Google'}
                </button>
            </div>
        </div>
    );
};
