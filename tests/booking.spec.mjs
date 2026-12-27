import { test, expect } from '@playwright/test';

test('a guest can plan, edit and cancel without external requests', async ({
  page,
  baseURL,
}, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseURL || ['data:', 'blob:'].includes(url.protocol))
      return route.continue();
    errors.push(url.origin);
    return route.abort();
  });
  const button = (name) => page.getByRole('button', { name, exact: true });
  const tap = (name) => button(name).click();
  const checkWidth = async () =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      page.viewportSize().width,
    );
  await page.goto('/');
  await expect(button('Find a time')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await checkWidth();
  await page.screenshot({ path: info.outputPath('home.png') });
  await tap('Help');
  await tap('Explore ceremonies');
  await tap('Profile');
  await tap('Kannada');
  await tap('Explore');
  await tap('Griha Pravesh');
  await expect(button('Kannada')).toHaveAttribute('aria-pressed', 'true');
  await checkWidth();
  await page.screenshot({ path: info.outputPath('planner.png') });
  await tap('Save demo booking');
  await expect(page.getByText('Demo booking saved.')).toBeVisible();
  await tap('Explore');
  await tap('Find a time');
  await tap('Save demo booking');
  await expect(page.getByText(/already have a plan/)).toBeVisible();
  await tap('Back');
  await tap('Bookings');
  await tap('Reschedule');
  await tap('18:00');
  await tap('Save changes');
  await expect(page.getByText(/18:00/)).toBeVisible();
  await tap('Cancel');
  await tap('Keep booking');
  await tap('Cancel');
  await tap('Confirm cancellation');
  await expect(page.getByText('Your calendar is clear')).toBeVisible();
  await tap('Profile');
  await tap('Reset session');
  await tap('Clear everything');
  await tap('Vivah');
  await expect(button('Hindi')).toHaveAttribute('aria-pressed', 'true');
  await tap('Save demo booking');
  await page.reload();
  await tap('Bookings');
  await expect(page.getByText('Your calendar is clear')).toBeVisible();
  expect(errors).toEqual([]);
});
