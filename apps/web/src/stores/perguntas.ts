'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { erroPergunta, erroResposta } from '@/lib/regras/perguntas';
import { PERGUNTAS_DEMO } from '@/mocks/perguntas';
import type { PerguntaProduto } from '@/types/domain';

/**
 * Perguntas sobre produtos: estado da DEMONSTRAÇÃO, compartilhado entre a página do
 * produto e o painel da loja no mesmo navegador.
 * No back-end: POST /v1/produtos/{id}/perguntas (conta de comprador) e
 * POST /v1/painel/perguntas/{id}/resposta (só a loja dona do produto).
 */
interface EstadoPerguntas {
  hidratado: boolean;
  perguntas: PerguntaProduto[];
  perguntar: (
    p: Pick<PerguntaProduto, 'produtoId' | 'produtoNome' | 'lojaId' | 'autorId' | 'texto'>,
  ) => boolean;
  /** Uma resposta por pergunta, só da loja dona do produto. */
  responder: (id: string, lojaId: string, texto: string) => boolean;
}

export const usePerguntas = create<EstadoPerguntas>()(
  persist(
    (set, get) => ({
      hidratado: false,
      perguntas: PERGUNTAS_DEMO,
      perguntar: (p) => {
        if (!p.autorId || erroPergunta(p.texto)) return false;
        const nova = {
          ...p,
          texto: p.texto.trim(),
          id: crypto.randomUUID(),
          criadaEm: new Date().toISOString(),
        };
        set((s) => ({ perguntas: [...s.perguntas, nova] }));
        return true;
      },
      responder: (id, lojaId, texto) => {
        const alvo = get().perguntas.find((p) => p.id === id);
        if (!alvo || alvo.lojaId !== lojaId || alvo.resposta || erroResposta(texto)) return false;
        const resposta = { texto: texto.trim(), respondidaEm: new Date().toISOString() };
        set((s) => ({ perguntas: s.perguntas.map((p) => (p.id === id ? { ...p, resposta } : p)) }));
        return true;
      },
    }),
    {
      name: 'ct-perguntas-v1',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ perguntas: s.perguntas }),
      onRehydrateStorage: () => () => usePerguntas.setState({ hidratado: true }),
    },
  ),
);
