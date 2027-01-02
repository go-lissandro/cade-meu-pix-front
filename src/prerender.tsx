/** Usado só no build, por scripts/prerender.mjs, para gravar a apresentação pronta no HTML. */
import { renderToString } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaticRouter } from 'react-router-dom/server';
import { AuthProvider } from '@/contexts/AuthContext';
import LandingPage from '@/pages/LandingPage';

export const renderLanding = () =>
  renderToString(
    <QueryClientProvider client={new QueryClient()}>
      <StaticRouter location="/">
        <AuthProvider>
          <LandingPage />
        </AuthProvider>
      </StaticRouter>
    </QueryClientProvider>,
  );
