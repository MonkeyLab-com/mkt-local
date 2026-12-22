import { expect, test, type Page } from '@playwright/test';
import { aviso, entrarComoLojista, primeiraVisita } from './ajuda';

const entrarComoComprador = async (page: Page) => {
  await page.getByRole('link', { name: 'Entrar para perguntar' }).click();
  await page.getByRole('textbox', { name: 'E-mail' }).fill('comprador@exemplo.com');
  await page.getByLabel('Senha').fill('Demo12345');
  await page.locator('main').getByRole('button', { name: 'Entrar', exact: true }).click();
};

test.describe('Atacado (CLAUDE.md §13.27)', () => {
  test('preço muda na faixa, passa de 10 unidades e chega à sacola', async ({ page }) => {
    await primeiraVisita(page);
    await page.goto('/p/p7');
    const main = page.locator('main');
    await expect(main.getByRole('region', { name: 'Preços no atacado' })).toContainText('Leve mais 9');
    await main.getByRole('textbox', { name: 'Quantidade' }).fill('50');
    await expect(main).toContainText(/50 × R\$\s31,90/);
    await page.getByRole('button', { name: 'Comprar agora' }).click();
    await expect(page).toHaveURL(/\/sacola$/);
    await expect(main).toContainText(/Preço de atacado: R\$\s31,90/);
    await expect(main).toContainText(/R\$\s1\.595,00/);
    await main.getByRole('textbox', { name: /Quantidade de Argamassa/ }).fill('9');
    await expect(main).toContainText(/Leve mais 1 e pague R\$\s34,90/);
    await expect(main).toContainText(/R\$\s346,50/);
  });

  test('opções diferentes do mesmo produto somam para a faixa', async ({ page }) => {
    await primeiraVisita(page);
    for (const idade of ['4', '6']) {
      await page.goto('/p/p4');
      await page.getByRole('button', { name: idade, exact: true }).click();
      await page.locator('main').getByRole('textbox', { name: 'Quantidade' }).fill('5');
      await page.getByRole('button', { name: 'Comprar agora' }).click();
      await expect(page).toHaveURL(/\/sacola$/);
    }
    await expect(page.locator('main').getByText(/Preço de atacado: R\$\s64,90/)).toHaveCount(2);
  });

  test('lojista liga o atacado, vale na hora e o comprador vê', async ({ page }) => {
    await entrarComoLojista(page);
    await primeiraVisita(page);
    await page.goto('/painel/produtos/p1');
    await page.getByRole('switch', { name: 'Vender no atacado' }).click();
    await page.getByLabel('A partir de (un.)').fill('20');
    await page.getByLabel('Preço por unidade (R$)').fill('99,90');
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page.getByText('O preço de atacado precisa ser menor que o preço de venda.')).toBeVisible();
    await page.getByLabel('Preço por unidade (R$)').fill('69,90');
    await expect(page.getByText('Vale na hora: preço de atacado.')).toBeVisible();
    await page.getByRole('button', { name: 'Salvar alterações' }).click();
    await expect(page).toHaveURL(/\/painel\/produtos$/);
    await page.goto('/p/p1');
    await expect(page.getByRole('region', { name: 'Preços no atacado' })).toContainText(/R\$\s69,90 cada/);
  });

  test('filtro Atacado mostra só produtos com faixa', async ({ page }) => {
    await primeiraVisita(page);
    await page.goto('/ofertas?f=atacado');
    const main = page.locator('main');
    await expect(main.getByText('Jaqueta jeans infantil').first()).toBeVisible();
    await expect(main.getByText('Camisa social slim fit algodão')).toHaveCount(0);
  });
});

test('pergunta só fica pública depois da resposta da loja', async ({ page }) => {
  await entrarComoLojista(page);
  await primeiraVisita(page);
  await page.goto('/p/p1');
  await expect(page.getByRole('region', { name: 'Avaliação da loja' })).toContainText('avaliações');
  const perguntas = page.getByRole('region', { name: 'Perguntas para a loja' });
  await expect(perguntas).toContainText('O tecido encolhe depois da lavagem?');
  // Pergunta de outra pessoa sem resposta não aparece.
  await expect(perguntas).not.toContainText('Vocês fazem bordado');

  await entrarComoComprador(page);
  await expect(page).toHaveURL(/\/p\/p1$/);
  await perguntas.getByLabel('Sua pergunta').fill('Me chama no 44 99999-0000');
  await perguntas.getByRole('button', { name: 'Perguntar' }).click();
  await expect(perguntas.getByText(/Não inclua telefone/)).toBeVisible();
  await perguntas.getByLabel('Sua pergunta').fill('A manga é longa mesmo no P?');
  await perguntas.getByRole('button', { name: 'Perguntar' }).click();
  await aviso(page, 'Pergunta enviada.');
  await expect(perguntas).toContainText('Aguardando resposta');

  await page.goto('/painel/perguntas');
  const item = page.getByRole('listitem').filter({ hasText: 'A manga é longa mesmo no P?' });
  await item.getByLabel('Sua resposta').fill('Sim, a manga é longa em todos os tamanhos.');
  await item.getByRole('button', { name: 'Responder e publicar' }).click();
  await aviso(page, 'Resposta publicada');
  await expect(item).toHaveCount(0);

  // Visitante (sem conta) vê a pergunta e a resposta.
  await page.evaluate(() => localStorage.removeItem('ct-comprador-v1'));
  await page.goto('/p/p1');
  await expect(perguntas).toContainText('A manga é longa mesmo no P?');
  await expect(perguntas).toContainText('Sim, a manga é longa em todos os tamanhos.');
  await expect(perguntas).not.toContainText('Sua pergunta');
});
