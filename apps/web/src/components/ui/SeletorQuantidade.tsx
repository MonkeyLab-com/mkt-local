'use client';

import { useState } from 'react';
import { Icone } from './Icone';

/**
 * Menos, quantidade, mais. No atacado (`digitavel`) o número pode ser digitado:
 * ninguém clica 49 vezes para comprar 50.
 */
export function SeletorQuantidade({
  valor,
  maximo,
  digitavel = false,
  rotulo = 'Quantidade',
  mudar,
}: {
  valor: number;
  maximo: number;
  digitavel?: boolean;
  rotulo?: string;
  mudar: (n: number) => void;
}) {
  // Texto em edição: permite apagar o campo antes de digitar o número novo.
  const [texto, setTexto] = useState<string | null>(null);
  const limitar = (n: number) => Math.max(1, Math.min(maximo, n));
  return (
    <div className="quantidade" role="group" aria-label={rotulo}>
      <button type="button" aria-label="Diminuir" onClick={() => mudar(limitar(valor - 1))}>
        <Icone nome="minus" />
      </button>
      {digitavel ? (
        <input
          className="h-11 w-14 border-0 bg-transparent p-0 text-center text-base font-bold text-grafite"
          inputMode="numeric"
          aria-label={rotulo}
          value={texto ?? String(valor)}
          onChange={(e) => {
            const t = e.target.value.replace(/\D/g, '').slice(0, 3);
            setTexto(t);
            if (Number(t) >= 1) mudar(limitar(Number(t)));
          }}
          onBlur={() => setTexto(null)}
        />
      ) : (
        <span aria-live="polite">{valor}</span>
      )}
      <button type="button" aria-label="Aumentar" onClick={() => mudar(limitar(valor + 1))}>
        <Icone nome="plus" />
      </button>
    </div>
  );
}
