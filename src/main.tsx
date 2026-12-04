import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'Unknown rendering error'
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Cashoopay render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{maxWidth:760,margin:'10vh auto',padding:24,fontFamily:'system-ui,sans-serif',color:'#242424'}}>
          <h1 style={{color:'#B22234'}}>Cashoopay-Service</h1>
          <h2>Page loading error</h2>
          <p>The website encountered a display error. It is not a blank page now.</p>
          <pre style={{whiteSpace:'pre-wrap',background:'#f4f0eb',padding:12,borderRadius:8}}>{this.state.message}</pre>
          <button style={{padding:'12px 18px',background:'#B22234',color:'#fff',border:0,borderRadius:8}} onClick={() => window.location.reload()}>Reload website</button>
        </main>
      );
    }
    return this.props.children;
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistrations().then(async (registrations) => {
      const oldOnes = registrations.filter((r) =>
        r.scope === window.location.origin + '/' ||
        r.scope.startsWith(window.location.origin + '/cashoopay-service/')
      );
      if (oldOnes.length) {
        await Promise.all(oldOnes.map((r) => r.unregister()));
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.filter((k) => /cashoopay/i.test(k)).map((k) => caches.delete(k)));
        }
        if (!sessionStorage.getItem('cashoopay-sw-reset-v1')) {
          sessionStorage.setItem('cashoopay-sw-reset-v1', '1');
          window.location.reload();
        }
      }
    }).catch(() => undefined);
  });
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <RootErrorBoundary><App /></RootErrorBoundary>
    </React.StrictMode>
  );
}
