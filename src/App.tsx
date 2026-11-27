import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CRMProvider } from './context/CRMContext';
import { ToastProvider } from './components/ui/Toast';
import { AppLayout } from './components/layout/AppLayout';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CRMProvider>
          <ToastProvider>
            <AppLayout />
          </ToastProvider>
        </CRMProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
