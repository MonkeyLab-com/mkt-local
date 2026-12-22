/**
 * Venda no atacado (CLAUDE.md §5.3 e §13.27): a loja define faixas de preço por
 * quantidade em cada produto. O comprador paga o preço da faixa que atingir.
 * No back-end a mesma conta roda na cotação e na criação do pedido.
 */
import type { Centavos, FaixaAtacado, ItemSacola, Produto } from '@/types/domain';

export const MAX_FAIXAS = 3; // [PROPOSTA]
export const QTD_MAX_VAREJO = 10; // §5.4
export const QTD_MAX_ATACADO = 999; // [PROPOSTA]

/** Kit (desconto próprio) e digital ficam fora do atacado: o editor não oferece as faixas. [PROPOSTA] */
type ComAtacado = Pick<Produto, 'precoCentavos' | 'atacado'>;

/** Faixas em ordem de quantidade, só as que valem a pena frente ao preço de varejo. */
export const faixasValidas = (p: ComAtacado): FaixaAtacado[] =>
  (p.atacado ?? [])
    .filter((f) => f.precoCentavos < p.precoCentavos)
    .sort((a, b) => a.quantidadeMinima - b.quantidadeMinima);

export const quantidadeMaxima = (p: ComAtacado) =>
  faixasValidas(p).length ? QTD_MAX_ATACADO : QTD_MAX_VAREJO;

/** Faixa atingida pela quantidade (null = varejo). */
export const faixaAtingida = (p: ComAtacado, quantidade: number): FaixaAtacado | null =>
  faixasValidas(p)
    .filter((f) => quantidade >= f.quantidadeMinima)
    .at(-1) ?? null;

/** Próxima faixa, para dizer "Leve mais N e pague X cada". */
export const proximaFaixa = (p: ComAtacado, quantidade: number): FaixaAtacado | null =>
  faixasValidas(p).find((f) => quantidade < f.quantidadeMinima) ?? null;

/** Preço de uma unidade para a quantidade comprada. */
export const precoPorQuantidade = (p: ComAtacado, quantidade: number): Centavos =>
  faixaAtingida(p, quantidade)?.precoCentavos ?? p.precoCentavos;

/** Soma as opções do mesmo produto: 5 P + 5 M contam 10 para a faixa. [PROPOSTA] */
export function quantidadePorProduto(itens: ItemSacola[]): Record<string, number> {
  const total: Record<string, number> = {};
  for (const i of itens) total[i.produtoId] = (total[i.produtoId] ?? 0) + i.quantidade;
  return total;
}

/** Erro do cadastro das faixas, ou null. Lista vazia = produto só no varejo. */
export function erroAtacado(faixas: FaixaAtacado[], precoVarejo: Centavos): string | null {
  if (faixas.length > MAX_FAIXAS) return `No máximo ${MAX_FAIXAS} faixas de atacado.`;
  let anterior: FaixaAtacado | null = null;
  for (const f of faixas) {
    if (!Number.isInteger(f.quantidadeMinima) || f.quantidadeMinima < 2)
      return 'A quantidade mínima do atacado começa em 2 unidades.';
    if (f.quantidadeMinima > QTD_MAX_ATACADO)
      return `A quantidade mínima vai até ${QTD_MAX_ATACADO} unidades.`;
    if (!(f.precoCentavos > 0)) return 'Informe o preço de cada faixa de atacado.';
    if (!(f.precoCentavos < precoVarejo)) return 'O preço de atacado precisa ser menor que o preço de venda.';
    if (anterior && f.quantidadeMinima <= anterior.quantidadeMinima)
      return 'Cada faixa precisa de uma quantidade maior que a anterior.';
    if (anterior && f.precoCentavos >= anterior.precoCentavos)
      return 'Cada faixa precisa de um preço menor que a anterior.';
    anterior = f;
  }
  return null;
}
