'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { FaixaAtacado, Produto } from '@/types/domain';

/**
 * Faixas de atacado que o lojista salvou no painel (DEMONSTRAÇÃO), por produto.
 * Separado do estado do painel pelo mesmo motivo das logos: a vitrine só precisa disto.
 * No back-end as faixas vêm no próprio produto (GET /v1/produtos/{id}).
 */
interface EstadoAtacado {
  faixas: Record<string, FaixaAtacado[]>;
  definir: (produtoId: string, faixas: FaixaAtacado[]) => void;
}

export const useAtacado = create<EstadoAtacado>()(
  persist(
    (set) => ({
      faixas: {},
      definir: (id, faixas) => set((s) => ({ faixas: { ...s.faixas, [id]: faixas } })),
    }),
    {
      name: 'ct-atacado-v1',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ faixas: s.faixas }),
    },
  ),
);

/** Produto com as faixas em vigor: as salvas no painel valem sobre as do catálogo. */
export const comAtacadoSalvo = (p: Produto, salvas: EstadoAtacado['faixas']): Produto =>
  salvas[p.id] ? { ...p, atacado: salvas[p.id] } : p;
