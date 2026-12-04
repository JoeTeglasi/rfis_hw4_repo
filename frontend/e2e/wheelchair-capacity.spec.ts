// A4-CR-2: the dispatcher cannot accept a change that would exceed wheelchair securement capacity.
// T049. FR-CR2-1: AC-1 (accept is disabled), AC-2 (the explanation and its contents), boundary
// (a change within capacity is accepted exactly as before; decline still works).
import { expect, test, type Page } from '@playwright/test';

/** Janelle requests a new pickup time for her return trip, then the dispatcher view opens. */
async function requestThenOpenDispatcher(page: Page, time: string): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'Change pickup time' }).click();
  await page.getByLabel('New pickup time').fill(time);
  await page.getByRole('button', { name: 'Review change' }).click();
  await page.getByRole('button', { name: 'Submit change' }).click();
  await expect(page.getByText('has been sent to the dispatcher')).toBeVisible();
  await page.getByRole('button', { name: /Dispatcher \(Frank\)/ }).click();
  await expect(page.getByRole('heading', { name: /Janelle: pickup 17:00–17:30 →/ })).toBeVisible();
}

test.describe('A4-CR-2: wheelchair securement capacity', () => {
  test('AC-1: accept is disabled for a change that exceeds wheelchair capacity (S3, 15:15)', async ({ page }) => {
    await requestThenOpenDispatcher(page, '15:15');
    const accept = page.getByRole('button', { name: 'Accept change' });
    await expect(accept).toBeDisabled();

    // Clicking a disabled button does nothing: the change stays pending and nothing is accepted.
    await accept.click({ force: true });
    await expect(page.getByText(/^Accepted:/)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Dispatcher \(Frank\) · 1 pending/ })).toBeVisible();
    await page.getByRole('button', { name: 'Driver' }).click();
    await expect(page.getByText(/Changed \d\d:\d\d/)).toHaveCount(0);
  });

  test('AC-2: an error message explains why, with vehicle, trip, manifest count, capacity and where', async ({ page }) => {
    await requestThenOpenDispatcher(page, '15:15');
    const alert = page.getByRole('alert');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('This change cannot be accepted');
    await expect(alert).toContainText('wheelchair securement');
    // Vehicle identifier and maximum securement capacity.
    await expect(alert).toContainText('Van 07 (v-07), maximum 2 wheelchair securement positions');
    // Trip identifier, requested start time and origin.
    await expect(alert).toContainText('Trip: t-janelle-return (Janelle)');
    await expect(alert).toContainText('requested start 15:15–15:45');
    await expect(alert).toContainText('origin Office Park, Building 4');
    // Wheelchair passengers on the current manifest.
    await expect(alert).toContainText('Current manifest: 4 wheelchair riders on this run, at most 2 on board at once');
    // Where in the trip the violation would occur.
    await expect(alert).toContainText(/Where: from Janelle’s pickup at Office Park, Building 4 \(about \d\d:\d\d\) until Ruth P\.’s drop-off at Ruth’s home \(about \d\d:\d\d\)/);
    // The message is tied to the disabled button for screen-reader users.
    const accept = page.getByRole('button', { name: 'Accept change' });
    await expect(accept).toHaveAccessibleDescription(/cannot be accepted/);
  });

  test('boundary: the blocked change can still be declined with a reason', async ({ page }) => {
    await requestThenOpenDispatcher(page, '15:15');
    await page.getByLabel('Reason for declining (shown to the rider)').fill('No wheelchair position free');
    await page.getByRole('button', { name: 'Decline change' }).click();
    await expect(page.getByText(/^Declined: Janelle has been told why/)).toBeVisible();
  });

  test('boundary: a change within wheelchair capacity is accepted as before (S2, 15:45)', async ({ page }) => {
    await requestThenOpenDispatcher(page, '15:45');
    await expect(page.getByRole('alert')).toHaveCount(0);
    const accept = page.getByRole('button', { name: 'Accept change' });
    await expect(accept).toBeEnabled();
    await accept.click();
    await expect(page.getByText("Accepted: Janelle's pickup is now 15:45–16:15")).toBeVisible();
  });
});
