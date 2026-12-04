// Acceptance tests for change request A4-CR-2 in a real browser (specs/002-wheelchair-securement-limit).
// T005: AC-1 (Accept disabled, attempt prevented, boundary: other changes still accepted),
// AC-2 (error message with every FR-CR2-4 field). Scenarios use the seeded day: S3 (15:15)
// overfills Van 07's 2 wheelchair positions, S2 (15:45) does not.
import { expect, test, type Page } from '@playwright/test';

/** Janelle requests a new pickup time for her return trip from the rider view. */
async function riderRequests(page: Page, time: string) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Change pickup time' }).click();
  await page.getByLabel('New pickup time').fill(time);
  await page.getByRole('button', { name: 'Review change' }).click();
  await page.getByRole('button', { name: 'Submit change' }).click();
  await expect(page.getByText(/has been sent to the dispatcher/)).toBeVisible();
}

async function openDispatcher(page: Page) {
  await page.getByRole('button', { name: /Dispatcher \(Frank\)/ }).click();
  await expect(page.getByRole('heading', { name: 'Same-day changes awaiting a decision' })).toBeVisible();
}

test.describe('A4-CR-2: wheelchair securement capacity', () => {
  test('AC-1, AC-2: Accept is disabled and the reason is shown for a change that overfills the wheelchair positions', async ({ page }) => {
    await riderRequests(page, '15:15');
    await openDispatcher(page);

    const accept = page.getByRole('button', { name: 'Accept change' });
    await expect(accept).toBeDisabled();

    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(accept).toHaveAttribute('aria-describedby', (await alert.getAttribute('id'))!);
    await expect(alert).toContainText('Cannot accept: Van 07 would carry more wheelchairs than it can secure');

    const fact = (label: string) => alert.locator('div', { has: page.locator('dt', { hasText: label }) }).locator('dd');
    await expect(fact('Vehicle')).toHaveText('Van 07 (v-07), run R-12');
    await expect(fact('Wheelchair securement capacity')).toHaveText('2 positions');
    await expect(fact('Trip')).toHaveText('t-janelle-return (Janelle)');
    await expect(fact('Requested start')).toHaveText('15:15 (pickup window 15:15–15:45, estimated pickup 15:42)');
    await expect(fact('Origin')).toHaveText('Office Park, Building 4');
    await expect(fact('Wheelchair passengers on the current manifest')).toHaveText(
      '4 (Ruth P., Luis M., Janelle, Mei L.); at most 2 on board at once',
    );
    await expect(fact('Where the overflow would occur')).toHaveText(
      'From Janelle’s pickup at Office Park, Building 4 (about 15:42) until Ruth P.’s drop-off at Ruth’s home ' +
        '(about 16:01): 3 wheelchairs on board (Ruth P., Luis M., Janelle), 1 more than the 2 positions',
    );
  });

  test('AC-1: forcing the disabled button does not accept the change', async ({ page }) => {
    await riderRequests(page, '15:15');
    await openDispatcher(page);

    const accept = page.getByRole('button', { name: 'Accept change' });
    await accept.evaluate((b) => b.removeAttribute('disabled'));
    await accept.click({ force: true });

    // Still pending; nothing accepted.
    await expect(page.getByText(/^Accepted:/)).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Pending (1)' })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Accepted' })).toHaveCount(0);

    // The driver's manifest is unchanged: no stop is marked as changed, Janelle still at 17:00.
    await page.getByRole('button', { name: 'Driver' }).click();
    await expect(page.getByText(/^Changed \d\d:\d\d$/)).toHaveCount(0);
    await expect(page.getByRole('row', { name: /Pickup Janelle/ })).toContainText('17:00–17:30');

    // The rider's original pickup still stands.
    await page.getByRole('button', { name: 'Rider (Janelle)' }).click();
    await expect(page.getByText('Scheduled · change pending')).toBeVisible();
  });

  test('AC-1 boundary: a blocked change can still be declined with a reason', async ({ page }) => {
    await riderRequests(page, '15:15');
    await openDispatcher(page);
    await page.getByLabel('Reason for declining (shown to the rider)').fill('No free wheelchair position at that time');
    await page.getByRole('button', { name: 'Decline change' }).click();
    await expect(page.getByText(/^Declined: Janelle has been told why/)).toBeVisible();
  });

  test('AC-1 boundary: a change within wheelchair capacity is accepted exactly as before', async ({ page }) => {
    await riderRequests(page, '15:45');
    await openDispatcher(page);

    const accept = page.getByRole('button', { name: 'Accept change' });
    await expect(accept).toBeEnabled();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await accept.click();
    await expect(page.getByText('Accepted: Janelle\'s pickup is now 15:45–16:15. The driver\'s manifest is updated.')).toBeVisible();

    await page.getByRole('button', { name: 'Driver' }).click();
    await expect(page.getByRole('row', { name: /Pickup Janelle/ })).toContainText('15:45–16:15');
  });
});
