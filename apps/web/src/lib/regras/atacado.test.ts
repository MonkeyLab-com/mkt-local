import { describe, expect, it } from 'vitest';
import {
  erroAtacado,
  faixaAtingida,
  precoPorQuantidade,
  proximaFaixa,
  quantidadeMaxima,
  quantidadePorProduto,
} from './atacado';

const p = {
  precoCentavos: 3850,
  atacado: [
    { quantidadeMinima: 50, precoCentavos: 3190 },
    { quantidadeMinima: 10, precoCentavos: 3490 },
  ],
};

describe('preço de atacado', () => {
  it('muda exatamente na quantidade mínima da faixa', () => {
    expect(precoPorQuantidade(p, 9)).toBe(3850);
    expect(precoPorQuantidade(p, 10)).toBe(3490);
    expect(precoPorQuantidade(p, 49)).toBe(3490);
    expect(precoPorQuantidade(p, 50)).toBe(3190);
  });
  it('sem faixas vale o varejo, até 10 unidades', () => {
    const varejo = { precoCentavos: 3850 };
    expect(precoPorQuantidade(varejo, 10)).toBe(3850);
    expect(quantidadeMaxima(varejo)).toBe(10);
    expect(quantidadeMaxima(p)).toBe(999);
  });
  it('nunca cobra mais que o varejo se o preço de venda cair', () => {
    expect(precoPorQuantidade({ ...p, precoCentavos: 3300 }, 10)).toBe(3300);
    expect(precoPorQuantidade({ ...p, precoCentavos: 3300 }, 50)).toBe(3190);
  });
  it('informa a próxima faixa', () => {
    expect(proximaFaixa(p, 1)?.quantidadeMinima).toBe(10);
    expect(proximaFaixa(p, 10)?.quantidadeMinima).toBe(50);
    expect(proximaFaixa(p, 50)).toBeNull();
    expect(faixaAtingida(p, 1)).toBeNull();
  });
  it('soma as opções do mesmo produto', () => {
    const item = (opcao: string, quantidade: number) => ({
      chave: `p4|${opcao}|`,
      produtoId: 'p4',
      opcao,
      quantidade,
    });
    expect(quantidadePorProduto([item('P', 5), item('M', 5)])).toEqual({ p4: 10 });
  });
});

describe('cadastro das faixas', () => {
  const f = (quantidadeMinima: number, precoCentavos: number) => ({ quantidadeMinima, precoCentavos });
  it('aceita vazio e faixas crescentes com preço decrescente', () => {
    expect(erroAtacado([], 1000)).toBeNull();
    expect(erroAtacado([f(10, 900), f(50, 800)], 1000)).toBeNull();
  });
  it.each([
    [[f(1, 900)], /2 unidades/],
    [[f(1000, 900)], /999/],
    [[f(10, NaN)], /Informe o preço/],
    [[f(10, 1000)], /menor que o preço de venda/],
    [[f(10, 900), f(10, 800)], /quantidade maior/],
    [[f(10, 900), f(20, 900)], /preço menor/],
    [[f(2, 900), f(3, 800), f(4, 700), f(5, 600)], /No máximo 3/],
  ])('recusa %j', (faixas, msg) => {
    expect(erroAtacado(faixas, 1000)).toMatch(msg);
  });
});
