import { useState } from 'react';
import { Login } from './components/auth/Login';
import { DashboardLayout } from './layout/DashboardLayout';
import { Dashboard } from './components/dashboard/Dashboard';
import { useQueryClient } from '@tanstack/react-query';

function App() {
  const [token, setToken] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleLogout = () => {
    setToken(null);
    queryClient.clear();
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
  };

  if (!token) {
    return <Login onLoginSuccess={setToken} />;
  }

  return (
    <DashboardLayout
      onLogout={handleLogout}
      onRefresh={handleRefresh}
    >
      <Dashboard token={token} />
    </DashboardLayout>
  );
}

export default App;
