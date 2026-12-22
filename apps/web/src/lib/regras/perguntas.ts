/**
 * Perguntas sobre o produto (CLAUDE.md §5.3 e §13.27): o comprador pergunta, a loja
 * responde e só então a pergunta fica pública. O servidor repete estas regras.
 */
import type { PerguntaProduto } from '@/types/domain';

export const MIN_PERGUNTA = 5; // [PROPOSTA]
export const MAX_PERGUNTA = 500; // [PROPOSTA]
export const MAX_RESPOSTA = 1000; // [PROPOSTA]

/** Texto público: sem e-mail, link nem celular com DDD (LGPD e venda por fora). [PROPOSTA] */
const CONTATO = [
  /[^\s@]+@[^\s@]+\.[a-z]{2,}/i,
  /(https?:\/\/|www\.|wa\.me)/i,
  /(?<!\d)\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}(?!\d)/,
  /(?<!\d)9\d{4}[\s.-]\d{4}(?!\d)/,
];
export const temContato = (texto: string) => CONTATO.some((r) => r.test(texto));

const erroTexto = (texto: string, min: number, max: number): string | null => {
  const t = texto.trim();
  if (t.length < min) return min > 1 ? `Escreva pelo menos ${min} caracteres.` : 'Escreva a resposta.';
  if (t.length > max) return `Use até ${max} caracteres.`;
  if (temContato(t)) return 'Não inclua telefone, e-mail ou link: o texto fica público.';
  return null;
};
export const erroPergunta = (t: string) => erroTexto(t, MIN_PERGUNTA, MAX_PERGUNTA);
export const erroResposta = (t: string) => erroTexto(t, 1, MAX_RESPOSTA);

const recentes = (a: PerguntaProduto, b: PerguntaProduto) => b.criadaEm.localeCompare(a.criadaEm);

/** O que aparece na página: respondidas para todos; sem resposta, só para quem perguntou. */
export function perguntasVisiveis(todas: PerguntaProduto[], produtoId: string, usuarioId?: string) {
  const doProduto = todas.filter((p) => p.produtoId === produtoId).sort(recentes);
  return {
    respondidas: doProduto.filter((p) => p.resposta),
    minhasPendentes: doProduto.filter((p) => !p.resposta && !!usuarioId && p.autorId === usuarioId),
  };
}

/** Perguntas da loja: sem resposta primeiro da mais antiga; respondidas, da mais nova. */
export function perguntasDaLoja(todas: PerguntaProduto[], lojaId: string) {
  const daLoja = todas.filter((p) => p.lojaId === lojaId).sort(recentes);
  return {
    pendentes: daLoja.filter((p) => !p.resposta).reverse(),
    respondidas: daLoja.filter((p) => p.resposta),
  };
}
