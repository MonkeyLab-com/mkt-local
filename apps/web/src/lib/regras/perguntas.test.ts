import { describe, expect, it } from 'vitest';
import type { PerguntaProduto } from '@/types/domain';
import { erroPergunta, erroResposta, perguntasDaLoja, perguntasVisiveis, temContato } from './perguntas';

const q = (id: string, x: Partial<PerguntaProduto> = {}): PerguntaProduto => ({
  id,
  produtoId: 'p1',
  produtoNome: 'Camisa',
  lojaId: 'va',
  autorId: 'ana',
  texto: 'Encolhe na lavagem?',
  criadaEm: `2026-12-0${id}T10:00:00.000Z`,
  ...x,
});
const resposta = { texto: 'Não encolhe.', respondidaEm: '2026-12-09T10:00:00.000Z' };

describe('visibilidade das perguntas', () => {
  const todas = [
    q('1', { resposta }),
    q('2'),
    q('3', { autorId: 'bia' }),
    q('4', { produtoId: 'p2', resposta }),
  ];
  it('visitante só vê as respondidas do produto', () => {
    const v = perguntasVisiveis(todas, 'p1');
    expect(v.respondidas.map((x) => x.id)).toEqual(['1']);
    expect(v.minhasPendentes).toEqual([]);
  });
  it('quem perguntou vê a própria pendente, não a dos outros', () => {
    expect(perguntasVisiveis(todas, 'p1', 'ana').minhasPendentes.map((x) => x.id)).toEqual(['2']);
  });
  it('a loja vê só as suas, pendente mais antiga primeiro', () => {
    const l = perguntasDaLoja([...todas, q('5', { lojaId: 'outra' })], 'va');
    expect(l.pendentes.map((x) => x.id)).toEqual(['2', '3']);
    expect(l.respondidas.map((x) => x.id)).toEqual(['4', '1']);
  });
});

describe('texto público', () => {
  it.each(['me chama 44 99999-0000', '(44)999990000', '99999-0000', 'a@b.com', 'www.loja.com', 'wa.me/55'])(
    'recusa contato: %s',
    (t) => expect(temContato(t)).toBe(true),
  );
  it.each(['Serve de 2020-2021?', 'O código é 7891234567895?', 'Entrega no 87200-000?', 'Tem 40 x 60 cm?'])(
    'aceita: %s',
    (t) => expect(temContato(t)).toBe(false),
  );
  it('confere o tamanho', () => {
    expect(erroPergunta('  oi ')).toMatch(/pelo menos 5/);
    expect(erroPergunta('a'.repeat(501))).toMatch(/até 500/);
    expect(erroPergunta('Tem em azul?')).toBeNull();
    expect(erroResposta(' ')).toMatch(/Escreva/);
    expect(erroResposta('Sim')).toBeNull();
  });
});
