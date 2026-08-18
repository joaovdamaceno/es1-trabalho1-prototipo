import { expect, test } from '@playwright/test';

test('abre o assistente e envia uma mensagem com Enter', async ({ page }) => {
  let receivedBody: unknown;
  let postAttempts = 0;

  await page.route('**/api/chat', async (route) => {
    postAttempts += 1;
    receivedBody = route.request().postDataJSON();

    await route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      body: JSON.stringify({
        resposta: 'Posso ajudar com os dados da padaria.',
      }),
    });
  });

  await page.goto('/assistente');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Assistente de IA', exact: true }),
  ).toBeVisible();

  const isMobile = (page.viewportSize()?.width ?? 0) < 1024;
  if (isMobile) {
    await page.getByRole('button', { name: 'Abrir menu' }).click();
  }

  const assistantMenuLink = page
    .getByRole('navigation')
    .getByRole('link', { name: 'Assistente de IA' });
  await expect(assistantMenuLink).toHaveAttribute('aria-current', 'page');

  if (isMobile) {
    await assistantMenuLink.click();
  }

  const messageInput = page.getByRole('textbox', { name: 'Mensagem' });
  await messageInput.fill('Quais informações você consegue consultar?');
  await messageInput.press('Enter');

  await expect.poll(() => receivedBody).toEqual({
    mensagem: 'Quais informações você consegue consultar?',
  });
  await expect(
    page.getByRole('article', { name: 'Mensagem de Você' }),
  ).toContainText('Quais informações você consegue consultar?');
  await expect(
    page.getByRole('article', { name: 'Mensagem de Assistente' }),
  ).toContainText('Posso ajudar com os dados da padaria.');
  await expect(messageInput).toHaveValue('');
  expect(postAttempts).toBe(1);
});
