'use client';

import { useState, type ReactNode } from 'react';
import { Icone } from '@/components/ui/Icone';
import { MAX_FAIXAS, QTD_MAX_ATACADO } from '@/lib/regras/atacado';
import { paraCentavos } from '@/lib/regras/dinheiro';
import type { FaixaAtacado } from '@/types/domain';

interface Linha {
  id: string;
  minimo: string;
  preco: string;
}
const texto = (c: number) => (Number.isFinite(c) ? (c / 100).toFixed(2).replace('.', ',') : '');
const paraFaixa = (l: Linha): FaixaAtacado => ({
  quantidadeMinima: Number(l.minimo) || 0,
  precoCentavos: paraCentavos(l.preco),
});

/** Modo atacado do produto: liga, desliga e define as faixas. Vale na hora, como o preço. */
export function EditorAtacado({
  faixas,
  mudar,
  erro,
}: {
  faixas: FaixaAtacado[];
  mudar: (f: FaixaAtacado[]) => void;
  erro: ReactNode;
}) {
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    faixas.map((f, i) => ({
      id: `f${i}`,
      minimo: String(f.quantidadeMinima),
      preco: texto(f.precoCentavos),
    })),
  );
  const ligado = linhas.length > 0;
  const definir = (n: Linha[]) => {
    setLinhas(n);
    mudar(n.map(paraFaixa));
  };
  const nova = (): Linha => ({ id: crypto.randomUUID(), minimo: '', preco: '' });
  const alterar = (id: string, x: Partial<Linha>) =>
    definir(linhas.map((l) => (l.id === id ? { ...l, ...x } : l)));

  return (
    <div
      id="campo-atacado"
      tabIndex={-1}
      className="flex flex-col gap-3 rounded-[14px] border border-solid border-borda p-3.5"
    >
      <div className="flex items-center gap-3">
        <span className="flex flex-1 flex-col">
          <b>Vender no atacado</b>
          <span className="text-[13px] text-grafite-2">
            Quem leva mais unidades paga menos. O preço de venda continua valendo no varejo.
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={ligado}
          aria-label="Vender no atacado"
          className="interruptor"
          onClick={() => definir(ligado ? [] : [nova()])}
        />
      </div>
      {linhas.map((l, i) => (
        <div key={l.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] items-end gap-2.5">
          <div className="campo">
            <label htmlFor={`at-q-${l.id}`}>A partir de (un.)</label>
            <input
              id={`at-q-${l.id}`}
              className="input"
              inputMode="numeric"
              maxLength={String(QTD_MAX_ATACADO).length}
              value={l.minimo}
              placeholder="Ex.: 10"
              onChange={(e) => alterar(l.id, { minimo: e.target.value.replace(/\D/g, '') })}
            />
          </div>
          <div className="campo">
            <label htmlFor={`at-p-${l.id}`}>Preço por unidade (R$)</label>
            <input
              id={`at-p-${l.id}`}
              className="input"
              inputMode="decimal"
              value={l.preco}
              onChange={(e) => alterar(l.id, { preco: e.target.value })}
            />
          </div>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-[12px] border-0 bg-transparent text-grafite-2 hover:bg-linho"
            aria-label={`Remover faixa ${i + 1}`}
            onClick={() => definir(linhas.filter((x) => x.id !== l.id))}
          >
            <Icone nome="trash" />
          </button>
        </div>
      ))}
      {ligado && linhas.length < MAX_FAIXAS && (
        <button
          type="button"
          className="btn btn-sm btn-ghost self-start"
          onClick={() => definir([...linhas, nova()])}
        >
          <Icone nome="plus" tamanho="sm" />
          Adicionar faixa
        </button>
      )}
      {erro}
    </div>
  );
}
