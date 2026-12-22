/** Perguntas fictícias: algumas respondidas (públicas) e duas esperando a loja da demonstração. */
import type { PerguntaProduto } from '@/types/domain';

const respondida = (texto: string, respondidaEm: string) => ({ texto, respondidaEm });

export const PERGUNTAS_DEMO: PerguntaProduto[] = [
  {
    id: 'pg1',
    produtoId: 'p1',
    produtoNome: 'Camisa social slim fit algodão',
    lojaId: 'vale-azul',
    autorId: 'exemplo-1',
    texto: 'O tecido encolhe depois da lavagem?',
    criadaEm: '2026-12-10T13:20:00.000Z',
    resposta: respondida(
      'Não encolhe. O algodão já vem pré-lavado; lave em água fria e seque à sombra.',
      '2026-12-10T14:05:00.000Z',
    ),
  },
  {
    id: 'pg2',
    produtoId: 'p1',
    produtoNome: 'Camisa social slim fit algodão',
    lojaId: 'vale-azul',
    autorId: 'exemplo-2',
    texto: 'Tenho 1,80 m e uso M. Qual tamanho combina melhor?',
    criadaEm: '2026-12-15T18:40:00.000Z',
    resposta: respondida(
      'O corte é ajustado. Se prefere mais folga no corpo, escolha o G.',
      '2026-12-15T19:10:00.000Z',
    ),
  },
  {
    id: 'pg3',
    produtoId: 'p1',
    produtoNome: 'Camisa social slim fit algodão',
    lojaId: 'vale-azul',
    autorId: 'exemplo-3',
    texto: 'Vocês fazem bordado com o logo da empresa?',
    criadaEm: '2026-12-20T12:15:00.000Z',
  },
  {
    id: 'pg4',
    produtoId: 'p4',
    produtoNome: 'Jaqueta jeans infantil',
    lojaId: 'vale-azul',
    autorId: 'exemplo-4',
    texto: 'No atacado posso misturar as idades?',
    criadaEm: '2026-12-21T16:30:00.000Z',
  },
  {
    id: 'pg5',
    produtoId: 'p7',
    produtoNome: 'Argamassa AC-III 20 kg',
    lojaId: 'casa-obra',
    autorId: 'exemplo-5',
    texto: 'Serve para porcelanato em área externa?',
    criadaEm: '2026-12-12T11:00:00.000Z',
    resposta: respondida(
      'Serve. A AC-III é indicada para porcelanato e área externa.',
      '2026-12-12T11:45:00.000Z',
    ),
  },
];
