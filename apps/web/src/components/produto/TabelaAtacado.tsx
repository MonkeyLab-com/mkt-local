import { faixaAtingida, faixasValidas, proximaFaixa } from '@/lib/regras/atacado';
import { reais } from '@/lib/regras/dinheiro';
import type { Produto } from '@/types/domain';

/** Preços por quantidade na página do produto, com a faixa atual em destaque. */
export function TabelaAtacado({
  produto: p,
  quantidade,
  naSacola = 0,
}: {
  produto: Produto;
  quantidade: number;
  /** Unidades deste produto que já estão na sacola: também contam para a faixa. */
  naSacola?: number;
}) {
  const faixas = faixasValidas(p);
  if (!faixas.length) return null;
  const total = quantidade + naSacola;
  const atual = faixaAtingida(p, total);
  const proxima = proximaFaixa(p, total);
  const linhas = [{ quantidadeMinima: 1, precoCentavos: p.precoCentavos }, ...faixas];
  return (
    <section className="card flex flex-col gap-2.5" aria-label="Preços no atacado">
      <h2 className="text-lg">Compre mais e pague menos</h2>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {linhas.map((f, i) => {
          const ativa = (atual?.quantidadeMinima ?? 1) === f.quantidadeMinima;
          const ate = linhas[i + 1] ? linhas[i + 1]!.quantidadeMinima - 1 : null;
          return (
            <li
              key={f.quantidadeMinima}
              aria-current={ativa ? 'true' : undefined}
              className={`flex items-center justify-between gap-3 rounded-[12px] border border-solid px-3 py-2 text-sm ${
                ativa ? 'border-azul bg-azul-nevoa font-semibold text-marinho' : 'border-borda text-grafite-2'
              }`}
            >
              <span>
                {ate === null
                  ? `A partir de ${f.quantidadeMinima} un.`
                  : ate === f.quantidadeMinima
                    ? `${ate} un.`
                    : `${f.quantidadeMinima} a ${ate} un.`}
              </span>
              <span>{reais(f.precoCentavos)} cada</span>
            </li>
          );
        })}
      </ul>
      <span className="text-[13px] text-grafite-2" aria-live="polite">
        {proxima
          ? `Leve mais ${proxima.quantidadeMinima - total} e pague ${reais(proxima.precoCentavos)} cada.`
          : 'Você já tem o melhor preço deste produto.'}
        {naSacola > 0 && ` Contando ${naSacola} que já ${naSacola === 1 ? 'está' : 'estão'} na sacola.`}
        {p.variacao && ' As opções somam na mesma compra.'}
      </span>
    </section>
  );
}
