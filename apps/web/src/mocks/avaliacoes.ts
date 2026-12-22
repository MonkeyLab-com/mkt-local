/** Comentários fictícios de avaliações, por loja. Sem nome do comprador. */
import type { ComentarioLoja } from '@/types/domain';

const lista = (id: string, ...itens: Array<[number, string]>): ComentarioLoja[] =>
  itens.map(([nota, comentario], i) => ({ id: `${id}-${i + 1}`, nota, comentario }));

export const COMENTARIOS_LOJAS: Record<string, ComentarioLoja[]> = {
  'vale-azul': lista(
    'vale-azul',
    [5, 'Chegou no mesmo dia e a peça é igual à foto.'],
    [5, 'Troquei o tamanho na loja sem complicação.'],
    [4, 'Boa qualidade. A embalagem poderia ser melhor.'],
  ),
  'casa-obra': lista(
    'casa-obra',
    [5, 'Separaram tudo certo e avisaram quando saiu para entrega.'],
    [4, 'Bom preço. A entrega atrasou um pouco.'],
  ),
  'lar-bordado': lista('lar-bordado', [5, 'Bordado caprichado, muito bem embalado.']),
  'moveis-vale': lista('moveis-vale', [4, 'Móvel firme. O prazo de 3 dias foi cumprido.']),
  'bom-preco': lista(
    'bom-preco',
    [5, 'Entrega rápida e produtos dentro da validade.'],
    [4, 'Faltou um item, mas resolveram pelo chat.'],
  ),
  'ponto-cel': lista('ponto-cel', [4, 'Produto original e com nota fiscal.']),
  'atelie-linho': lista('atelie-linho', [5, 'Linho de verdade, acabamento lindo.']),
  'pet-amigo': lista('pet-amigo', [5, 'Sempre compro a ração aqui, nunca falhou.']),
};
