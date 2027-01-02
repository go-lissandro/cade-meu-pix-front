import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const resumo = {
  total_pending: 1, total_paid: 1, total_overdue: 0, total_partially_paid: 0,
  amount_to_receive: '10.00', amount_received: '5.00', charges_today: 0,
};

/** API falsa: responde pelo caminho e guarda o que foi chamado. */
function fakeApi(demoStatus = 201) {
  const calls: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*\/api\/v1/, '');
    calls.push(`${init?.method} ${path}`);
    if (path === '/auth/demo') {
      return demoStatus === 201
        ? json(201, { access_token: 'A', refresh_token: 'R' })
        : json(demoStatus, { detail: 'A demonstração está cheia agora. Tente de novo mais tarde.' });
    }
    if (path === '/users/me') return json(200, { id: 'u', name: 'Visitante', email: 'demo-1@example.com', is_demo: true });
    if (path.startsWith('/dashboard')) return json(200, resumo);
    return json(200, { items: [], total: 0, page: 1, limit: 100, pages: 0 });
  }));
  return calls;
}

async function abrir(path: string, demo = 'true') {
  vi.resetModules();
  vi.stubEnv('VITE_DEMO_MODE', demo);
  window.history.pushState({}, '', path);
  const { default: App } = await import('@/App');
  render(<App />);
}

describe('site público com demonstração', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('mostra a apresentação na raiz, sem chamar a API', async () => {
    const calls = fakeApi();
    await abrir('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/cadê meu pix/i);
    expect(calls).toEqual([]);
  });

  it('entra na demonstração e abre o painel com o aviso', async () => {
    const calls = fakeApi();
    await abrir('/');
    fireEvent.click(screen.getAllByRole('button', { name: 'Testar a demonstração' })[0]);
    await waitFor(() => expect(window.location.pathname).toBe('/dashboard'));
    expect(calls[0]).toBe('POST /auth/demo');
    expect(await screen.findByText(/dados fictícios/i)).toBeInTheDocument();
  });

  it('explica quando a demonstração não abre', async () => {
    fakeApi(503);
    await abrir('/');
    fireEvent.click(screen.getAllByRole('button', { name: 'Testar a demonstração' })[0]);
    expect(await screen.findByRole('alert')).toHaveTextContent(/está cheia/i);
    expect(window.location.pathname).toBe('/');
  });

  it('na demonstração, o login não pede e-mail nem senha', async () => {
    fakeApi();
    await abrir('/login');
    expect(await screen.findByRole('button', { name: 'Testar a demonstração' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Senha')).not.toBeInTheDocument();
  });

  it('fora da demonstração, continua com login e cadastro', async () => {
    fakeApi();
    await abrir('/login', '');
    expect(await screen.findByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Criar conta' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Testar a demonstração' })).not.toBeInTheDocument();
  });

  it('o caderno da apresentação dá baixa e desconta do total', async () => {
    fakeApi();
    await abrir('/');
    const total = screen.getByTestId('falta-receber');
    const antes = total.textContent;
    const baixas = screen.getAllByRole('button', { name: /^Dar baixa/ });
    fireEvent.click(baixas[0]);
    expect(total.textContent).not.toBe(antes);
    expect(screen.getAllByRole('button', { name: /^Dar baixa/ })).toHaveLength(baixas.length - 1);
  });

  it('painel sem sessão manda para o login', async () => {
    fakeApi();
    await abrir('/dashboard');
    await waitFor(() => expect(window.location.pathname).toBe('/login'));
  });
});
