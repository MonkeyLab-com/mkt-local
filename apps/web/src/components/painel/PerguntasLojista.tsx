'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CaixaVazia } from '@/components/ui/Basicos';
import { Icone } from '@/components/ui/Icone';
import { erroResposta, MAX_RESPOSTA, perguntasDaLoja } from '@/lib/regras/perguntas';
import { usePerguntas } from '@/stores/perguntas';
import type { PerguntaProduto } from '@/types/domain';
import { avisar, TituloPainel } from './Comum';
import { useLojaPainel } from './PainelContexto';

const quando = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  });

/** Perguntas feitas nos produtos da loja. Responder publica na página do produto (CLAUDE.md §7.6). */
export function PerguntasLojista() {
  const { loja } = useLojaPainel();
  const hidratado = usePerguntas((s) => s.hidratado);
  const todas = usePerguntas((s) => s.perguntas);
  const [aba, setAba] = useState<'pendentes' | 'respondidas'>('pendentes');
  const grupos = perguntasDaLoja(todas, loja.id);
  const lista = grupos[aba];

  return (
    <>
      <TituloPainel
        titulo="Perguntas"
        apoio="Ao responder, a pergunta e a resposta ficam visíveis para todos na página do produto."
        acao={
          <div className="segmentado" role="group" aria-label="Filtrar perguntas">
            <button type="button" aria-pressed={aba === 'pendentes'} onClick={() => setAba('pendentes')}>
              Sem resposta ({grupos.pendentes.length})
            </button>
            <button type="button" aria-pressed={aba === 'respondidas'} onClick={() => setAba('respondidas')}>
              Respondidas ({grupos.respondidas.length})
            </button>
          </div>
        }
      />
      {!hidratado ? (
        <div className="min-h-[40vh]" aria-busy="true" />
      ) : !lista.length ? (
        <CaixaVazia
          icone="chat"
          titulo={aba === 'pendentes' ? 'Tudo respondido' : 'Nenhuma resposta ainda'}
          texto={
            aba === 'pendentes'
              ? 'Quando alguém perguntar sobre um produto seu, a pergunta aparece aqui.'
              : 'As perguntas que você responder ficam guardadas aqui.'
          }
        />
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {lista.map((p) => (
            <Pergunta key={p.id} pergunta={p} />
          ))}
        </ul>
      )}
    </>
  );
}

function Pergunta({ pergunta: p }: { pergunta: PerguntaProduto }) {
  const [texto, setTexto] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const responder = (e: FormEvent) => {
    e.preventDefault();
    const problema = erroResposta(texto);
    setErro(problema);
    if (problema) return;
    if (usePerguntas.getState().responder(p.id, p.lojaId, texto))
      avisar('Resposta publicada na página do produto.');
  };
  return (
    <li className="card flex flex-col gap-2.5 [overflow-wrap:anywhere]">
      <span className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-grafite-2">
        <Link href={`/p/${p.produtoId}`} className="inline-flex min-h-toque items-center xl:min-h-0">
          {p.produtoNome}
        </Link>
        <time dateTime={p.criadaEm}>{quando(p.criadaEm)}</time>
      </span>
      <b>{p.texto}</b>
      {p.resposta ? (
        <span className="border-0 border-l-2 border-solid border-borda-fria pl-3 text-sm text-grafite-2">
          {p.resposta.texto}
        </span>
      ) : (
        <form method="post" noValidate onSubmit={responder} className="flex flex-col gap-2">
          <label htmlFor={`resposta-${p.id}`} className="rotulo">
            Sua resposta
          </label>
          <textarea
            id={`resposta-${p.id}`}
            className="input min-h-20 resize-y py-3"
            maxLength={MAX_RESPOSTA}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setErro(null);
            }}
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `erro-${p.id}` : undefined}
          />
          {erro && (
            <span id={`erro-${p.id}`} className="erro-campo" role="alert">
              {erro}
            </span>
          )}
          <button type="submit" className="btn btn-primary min-h-toque self-start">
            <Icone nome="send" />
            Responder e publicar
          </button>
        </form>
      )}
    </li>
  );
}
