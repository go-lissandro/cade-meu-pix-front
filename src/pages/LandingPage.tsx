import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { DemoButton } from '@/components/DemoButton';
import { DEMO_MODE } from '@/lib/demo';
import { useAuth } from '@/contexts/AuthContext';
import './landing.css';

const ANOTACOES = [
  { id: 1, quem: 'Oficina Dois Irmãos', oque: 'Troca de fonte', quando: 'venceu há 8 dias', valor: 260 },
  { id: 2, quem: 'Marina Duarte', oque: 'Aulas particulares', quando: 'venceu há 2 dias', valor: 240 },
  { id: 3, quem: 'Studio Bem Viver', oque: 'Mensalidade do sistema', quando: 'vence hoje', valor: 189.9 },
  { id: 4, quem: 'Padaria Pão da Serra', oque: 'Manutenção do site', quando: 'vence em 5 dias', valor: 350 },
];

const RECURSOS = [
  ['Clientes', 'Cadastre, busque e inative sem perder o histórico do que já foi cobrado.'],
  ['Cobranças', 'Valor, descrição e vencimento, com o status de cada uma: pendente, paga em parte, paga, vencida ou cancelada.'],
  ['Pagamentos', 'Registre o que entrou, total ou parcial, por Pix, transferência, dinheiro, cartão ou boleto. O saldo se ajusta sozinho.'],
  ['Calendário', 'Os vencimentos do mês numa tela só.'],
  ['Painel', 'Quanto falta receber, o que vence hoje e quantas cobranças estão pendentes, pagas ou atrasadas.'],
  ['Lembretes', 'A API agenda envio e reenvio por WhatsApp e e-mail em filas. Na demonstração eles ficam desligados.'],
];

const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const Caderno = () => {
  const [pagos, setPagos] = useState<number[]>([]);
  const falta = ANOTACOES.filter((a) => !pagos.includes(a.id)).reduce((t, a) => t + a.valor, 0);

  return (
    <section className="caderno" aria-label="Exemplo de anotações de cobrança">
      <ul>
        {ANOTACOES.map((a) => {
          const pago = pagos.includes(a.id);
          return (
            <li key={a.id} data-pago={pago}>
              <div className="caderno-texto">
                <span className="caderno-quem">{a.quem}</span>
                <span className="caderno-oque">{a.oque}, {pago ? 'pago' : a.quando}</span>
              </div>
              <span className="caderno-valor">{reais(a.valor)}</span>
              <button
                type="button"
                aria-label={pago ? `Desfazer baixa de ${a.quem}` : `Dar baixa em ${a.quem}`}
                onClick={() => setPagos((p) => (pago ? p.filter((id) => id !== a.id) : [...p, a.id]))}
              >
                {pago ? 'Desfazer' : 'Dar baixa'}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="caderno-total" aria-live="polite">
        <span>{falta > 0 ? 'Falta receber' : 'Caiu tudo'}</span>
        <strong data-testid="falta-receber">{reais(falta)}</strong>
      </p>
    </section>
  );
};

const Entrada = ({ variant }: { variant?: 'secondary' }) => {
  const { user } = useAuth();
  if (!user && DEMO_MODE) return <DemoButton size="lg" variant={variant} />;
  return (
    <Button size="lg" variant={variant} asChild>
      <Link to={user ? '/dashboard' : '/login'}>{user ? 'Abrir o painel' : 'Entrar'}</Link>
    </Button>
  );
};

const LandingPage = () => (
  <div className="landing">
    <main>
      <div className="abertura">
        <div className="abertura-conteudo">
          <div>
            <h1>Cadê meu Pix?</h1>
            <p className="abertura-texto">
              Cadê Meu Pix é um sistema de cobranças para autônomos e pequenos negócios. Você anota quem deve,
              quanto e até quando, e vê num painel o que já caiu e o que está atrasado.
            </p>
            <Entrada variant="secondary" />
            {DEMO_MODE && <p className="abertura-nota">Sem cadastro. Os dados são fictícios e somem em 24 horas.</p>}
          </div>
          <Caderno />
        </div>
      </div>

      <div className="miolo">
        <section>
          <h2>O que dá para fazer</h2>
          <dl className="recursos">
            {RECURSOS.map(([nome, texto]) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </section>

        <figure className="tela">
          <img
            src="/painel.webp" width={1280} height={800} loading="lazy"
            alt="Painel do Cadê Meu Pix com o total a receber, gráfico por status e cobranças recentes"
          />
          <figcaption>O painel, com os dados fictícios da demonstração.</figcaption>
        </figure>

        <section className="feito">
          <h2>Como foi feito</h2>
          <p>
            O painel é em React e TypeScript. A API é em Python, com FastAPI e PostgreSQL, e usa Celery e Redis
            nas filas de envio. O código dos dois está aberto:{' '}
            <a href="https://github.com/go-lissandro/cade-meu-pix">API</a> e{' '}
            <a href="https://github.com/go-lissandro/cade-meu-pix-front">painel</a>.
          </p>
          <Entrada />
        </section>
      </div>
    </main>

    <footer>
      <p>
        Projeto pessoal de <a href="https://go-lissandro.github.io/" rel="author">Lissandro Miranda Rocha</a>,
        desenvolvedor full stack em Belo Horizonte.{' '}
        <a href="https://go-lissandro.github.io/projetos/cade-meu-pix/">Sobre o projeto</a>{' '}
        <a href="https://www.linkedin.com/in/lissandro-miranda-rocha">LinkedIn</a>
      </p>
    </footer>
  </div>
);

export default LandingPage;
