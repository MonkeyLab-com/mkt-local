'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useComprador } from '@/stores/comprador';
import { Icone } from '@/components/ui/Icone';
import type { ComentarioLoja, Loja } from '@/types/domain';

/** Média, quantidade e vendas da loja, somando o que foi avaliado neste navegador (demo). */
function useNumerosDaLoja(loja: Loja) {
  const avaliacoes = useComprador((s) => s.avaliacoes ?? []);
  const pedidos = useComprador((s) => s.pedidos);
  const locais = avaliacoes.filter((a) => a.lojaId === loja.id);
  const vendasLocais = pedidos
    .filter((p) => p.pago)
    .flatMap((p) => p.subpedidos)
    .filter((sp) => sp.lojaId === loja.id && sp.status !== 'cancelado')
    .flatMap((sp) => sp.itens ?? [])
    .reduce((total, item) => total + item.quantidade, 0);
  const quantidade = loja.avaliacoes + locais.length;
  const media = quantidade
    ? (loja.nota * loja.avaliacoes + locais.reduce((soma, a) => soma + a.nota, 0)) / quantidade
    : 0;
  return {
    locais,
    media,
    quantidade,
    vendidos: (loja.itensVendidos ?? 0) + vendasLocais,
  };
}

const MAX_COMENTARIOS = 3;

/** Avaliação da loja em destaque na página do produto. É da loja, não do produto. */
export function AvaliacaoDaLoja({ loja, comentarios }: { loja: Loja; comentarios: ComentarioLoja[] }) {
  const { locais, media, quantidade, vendidos } = useNumerosDaLoja(loja);
  const lista = [
    ...locais.filter((a) => a.comentario).map((a) => ({ id: `${a.usuarioId}-${a.subpedidoId}`, ...a })),
    ...comentarios,
  ].slice(0, MAX_COMENTARIOS);
  return (
    <section
      id="avaliacao-loja"
      className="card my-[26px] flex flex-col gap-4"
      aria-labelledby="titulo-avaliacao"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="titulo-avaliacao">Avaliação da loja</h2>
          <span className="text-[13px] text-grafite-2">Notas de quem já comprou na {loja.nome}.</span>
        </div>
        <Link href={`/loja/${loja.id}`} className="btn btn-sm btn-soft">
          Conhecer a loja
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="font-titulo text-[40px] font-bold leading-none text-marinho">
          {media.toFixed(1).replace('.', ',')}
        </span>
        <span className="flex flex-col gap-1">
          <Estrelas nota={media} />
          <span className="text-[13px] text-grafite-2">
            {quantidade.toLocaleString('pt-BR')} {quantidade === 1 ? 'avaliação' : 'avaliações'} ·{' '}
            {vendidos.toLocaleString('pt-BR')} itens vendidos
          </span>
        </span>
      </div>
      {lista.length > 0 && (
        <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 lg:grid-cols-3" aria-label="Comentários">
          {lista.map((c) => (
            <li
              key={c.id}
              className="flex flex-col gap-1.5 rounded-[12px] bg-neutro-100 p-3 text-sm [overflow-wrap:anywhere]"
            >
              <Estrelas nota={c.nota} />
              {c.comentario}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Estrelas({ nota }: { nota: number }) {
  const cheias = Math.round(nota);
  return (
    <span
      role="img"
      aria-label={`Nota ${nota.toFixed(1).replace('.', ',')} de 5`}
      className="flex gap-0.5 text-aviso-texto"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Icone key={n} nome="star" tamanho="sm" className={n <= cheias ? 'fill-current' : 'opacity-40'} />
      ))}
    </span>
  );
}

/** Os dados acrescentados nesta demonstração ficam apenas neste navegador. */
export function ResumoAvaliacoes({
  loja,
  mostrarComentarios = false,
}: {
  loja: Loja;
  mostrarComentarios?: boolean;
}) {
  const { locais, media, quantidade, vendidos } = useNumerosDaLoja(loja);
  return (
    <div className="flex flex-col gap-2 text-sm text-grafite-2">
      <span>
        ★ {media.toFixed(1)} · {quantidade.toLocaleString('pt-BR')} avaliações ·{' '}
        {vendidos.toLocaleString('pt-BR')} itens vendidos
      </span>
      {mostrarComentarios &&
        locais.map((a) => (
          <div key={`${a.usuarioId}-${a.subpedidoId}`} className="rounded-lg bg-neutro-100 p-3">
            <b>{a.nota} de 5 estrelas</b>
            {a.comentario && <p className="mb-0 mt-1">{a.comentario}</p>}
          </div>
        ))}
    </div>
  );
}

export function AvaliarLoja({ subpedidoId, lojaNome }: { subpedidoId: string; lojaNome: string }) {
  const usuario = useComprador((s) => s.usuario);
  const avaliacoes = useComprador((s) => s.avaliacoes ?? []);
  const avaliarLoja = useComprador((s) => s.avaliarLoja);
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState('');
  const avaliada = avaliacoes.some((a) => a.subpedidoId === subpedidoId && a.usuarioId === usuario?.id);
  if (avaliada)
    return <p className="m-0 text-sm text-verde-texto">Sua avaliação desta loja foi registrada.</p>;
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    avaliarLoja(subpedidoId, nota, comentario);
  };
  return (
    <form onSubmit={enviar} className="flex flex-col gap-2 rounded-lg bg-neutro-100 p-3">
      <b>Avalie sua compra na {lojaNome}</b>
      <label htmlFor={`nota-${subpedidoId}`}>Nota da loja</label>
      <select
        id={`nota-${subpedidoId}`}
        className="input"
        value={nota}
        onChange={(e) => setNota(Number(e.target.value))}
      >
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} {n === 1 ? 'estrela' : 'estrelas'}
          </option>
        ))}
      </select>
      <label htmlFor={`comentario-${subpedidoId}`}>Comentário (opcional)</label>
      <textarea
        id={`comentario-${subpedidoId}`}
        className="input"
        maxLength={500}
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
      />
      <button className="btn btn-primary self-start" type="submit">
        Enviar avaliação
      </button>
      <span className="text-xs text-grafite-2">Na demonstração, a avaliação fica salva neste aparelho.</span>
    </form>
  );
}
