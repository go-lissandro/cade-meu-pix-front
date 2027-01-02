import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

/** Abre o painel numa conta temporária com dados fictícios. */
export const DemoButton = (props: ButtonProps) => {
  const { enterDemo } = useAuth();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = async () => {
    setError(null);
    setOpening(true);
    try {
      await enterDemo();
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível abrir a demonstração.');
      setOpening(false);
    }
  };

  return (
    <div>
      <Button {...props} onClick={open} disabled={opening}>
        {opening && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
        {opening ? 'Abrindo o painel' : 'Testar a demonstração'}
      </Button>
      {error && <p role="alert" className="mt-3 max-w-sm text-sm font-medium">{error}</p>}
    </div>
  );
};
