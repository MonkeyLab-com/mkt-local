'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Icone } from '@/components/ui/Icone';
import { erroPergunta, MAX_PERGUNTA, perguntasVisiveis } from '@/lib/regras/perguntas';
import { useComprador } from '@/stores/comprador';
import { usePerguntas } from '@/stores/perguntas';
import type { PerguntaProduto } from '@/types/domain';

const POR_VEZ = 5;
const data = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

/**
 * Perguntas à loja na página do produto (CLAUDE.md §5.3): perguntar exige conta;
 * a pergunta só fica pública depois da resposta, sem o nome de quem perguntou.
 */
export function PerguntasProduto({
  produtoId,
  produtoNome,
  lojaId,
  lojaNome,
}: {
  produtoId: string;
  produtoNome: string;
  lojaId: string;
  lojaNome: string;
}) {
  const usuario = useComprador((s) => (s.hidratado ? s.usuario : null));
  const todas = usePerguntas((s) => s.perguntas);
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [mostrar, setMostrar] = useState(POR_VEZ);
  useEffect(() => {
    void usePerguntas.persist.rehydrate();
  }, []);

  const { respondidas, minhasPendentes } = perguntasVisiveis(todas, produtoId, usuario?.id);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    const problema = erroPergunta(texto);
    setErro(problema);
    if (problema) return;
    if (!usePerguntas.getState().perguntar({ produtoId, produtoNome, lojaId, autorId: usuario.id, texto }))
      return;
    setTexto('');
    useComprador.getState().avisar('Pergunta enviada. Ela aparece aqui para todos quando a loja responder.');
  };

  return (
    <section id="perguntas" className="card my-[26px] flex flex-col gap-4" aria-labelledby="titulo-perguntas">
      <div className="flex flex-col gap-0.5">
        <h2 id="titulo-perguntas">Perguntas para a loja</h2>
        <span className="text-[13px] text-grafite-2">
          {lojaNome} responde. Depois da resposta, a pergunta fica visível para todos, sem o seu nome.
        </span>
      </div>

      {usuario ? (
        <form method="post" noValidate onSubmit={enviar} className="flex flex-col gap-2">
          <label htmlFor="pergunta" className="rotulo">
            Sua pergunta
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <textarea
              id="pergunta"
              className="input min-h-[52px] flex-1 resize-y py-3"
              rows={2}
              maxLength={MAX_PERGUNTA}
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                setErro(null);
              }}
              aria-invalid={erro ? true : undefined}
              aria-describedby={erro ? 'erro-pergunta dica-pergunta' : 'dica-pergunta'}
            />
            <button type="submit" className="btn btn-primary">
              Perguntar
            </button>
          </div>
          {erro && (
            <span id="erro-pergunta" className="erro-campo" role="alert">
              {erro}
            </span>
          )}
          <span id="dica-pergunta" className="dica">
            {texto.length}/{MAX_PERGUNTA} · não inclua telefone, e-mail ou dados pessoais
          </span>
        </form>
      ) : (
        <Link
          href={`/entrar?next=${encodeURIComponent(`/p/${produtoId}`)}`}
          className="btn btn-soft self-start"
        >
          <Icone nome="chat" />
          Entrar para perguntar
        </Link>
      )}

      {minhasPendentes.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-3 p-0" aria-label="Suas perguntas sem resposta">
          {minhasPendentes.map((p) => (
            <li
              key={p.id}
              className="flex flex-col items-start gap-1.5 rounded-[12px] bg-neutro-100 p-3 text-sm"
            >
              <span className="break-words [overflow-wrap:anywhere]">{p.texto}</span>
              <span className="status st-amber">Aguardando resposta · só você vê</span>
            </li>
          ))}
        </ul>
      )}

      {respondidas.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-4 p-0" aria-label="Perguntas respondidas">
          {respondidas.slice(0, mostrar).map((p) => (
            <Respondida key={p.id} pergunta={p} minha={p.autorId === usuario?.id} />
          ))}
        </ul>
      ) : (
        <span className="text-sm text-grafite-2">Nenhuma pergunta respondida ainda.</span>
      )}
      {respondidas.length > mostrar && (
        <button
          type="button"
          className="btn btn-ghost self-start"
          onClick={() => setMostrar((n) => n + POR_VEZ)}
        >
          Ver mais perguntas
        </button>
      )}
    </section>
  );
}

function Respondida({ pergunta: p, minha }: { pergunta: PerguntaProduto; minha: boolean }) {
  return (
    <li className="flex flex-col gap-1.5 text-sm [overflow-wrap:anywhere]">
      <span className="font-semibold">
        {p.texto}
        {minha && <span className="pill pill-indicada ml-2">Sua pergunta</span>}
      </span>
      <span className="border-0 border-l-2 border-solid border-borda-fria pl-3 text-grafite-2">
        <span className="sr-only">Resposta da loja: </span>
        {p.resposta!.texto}{' '}
        <time dateTime={p.resposta!.respondidaEm} className="whitespace-nowrap text-xs">
          {data(p.resposta!.respondidaEm)}
        </time>
      </span>
    </li>
  );
}
