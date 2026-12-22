import { PerguntasLojista } from '@/components/painel/PerguntasLojista';

export const metadata = { title: 'Perguntas' };

/** No back-end: GET /v1/painel/perguntas (só as da loja; equipe precisa da permissão "Produtos"). */
export default function Pagina() {
  return <PerguntasLojista />;
}
