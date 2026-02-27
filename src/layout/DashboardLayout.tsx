import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { LogOut, RefreshCw, Sun, Moon } from 'lucide-react';

interface DashboardLayoutProps {
    children: ReactNode;
    onLogout: () => void;
    onRefresh: () => void;
    isRefreshing?: boolean;
}

export const DashboardLayout = ({ children, onLogout, onRefresh, isRefreshing }: DashboardLayoutProps) => {
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');

    useEffect(() => {
        if (theme === 'light') {
            document.documentElement.classList.add('light');
        } else {
            document.documentElement.classList.remove('light');
        }
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    return (
        <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            {/* Header */}
            <header className="sticky top-0 z-30 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-colors duration-300">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl font-semibold tracking-tight">FinBoard</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary/50 transition-colors"
                            title="Cambiar tema"
                        >
                            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                        <button
                            onClick={onRefresh}
                            disabled={isRefreshing}
                            className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary/50 transition-colors disabled:opacity-50"
                            title="Actualizar datos"
                        >
                            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        </button>

                        <div className="h-6 w-px bg-border mx-1"></div>

                        <button
                            onClick={onLogout}
                            className="flex items-center gap-2 p-2 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10"
                            title="Cerrar sesión"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="hidden sm:inline text-sm font-medium">Salir</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 pt-6 pb-20 lg:pb-8">
                {children}
            </main>
        </div>
    );
};
