import { expect, test } from '@playwright/test';

const apiBaseUrl = process.env.PLAYWRIGHT_API_BASE_URL ?? 'http://127.0.0.1:7012';
const tinyPngBuffer = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl9l1wAAAAASUVORK5CYII=',
  'base64',
);

test('head office can review evidence and approve a submitted onboarding case', async ({
  page,
  request,
}) => {
  const unique = Date.now();
  const entityId = `playwright-kyc-${unique}`;
  const fullName = `Playwright Kyc ${unique}`;
  const firstName = 'Playwright';
  const lastName = `Kyc ${unique}`;
  const phoneNumber = `0942${String(unique).slice(-6)}`;
  const email = `playwright.kyc.${unique}@example.com`;
  const faydaFin = `4259${String(unique).slice(-8)}`;

  const upload = async (documentType: 'fayda_front' | 'fayda_back' | 'selfie') => {
    const response = await request.post(
      `${apiBaseUrl}/uploads/public-onboarding-documents`,
      {
        multipart: {
          file: {
            name: `${documentType}.png`,
            mimeType: 'image/png',
            buffer: tinyPngBuffer,
          },
          domain: 'onboarding',
          entityId,
          documentType,
        },
      },
    );

    expect(response.ok()).toBeTruthy();
    return (await response.json()) as { storageKey: string };
  };

  const [front, back, selfie] = await Promise.all([
    upload('fayda_front'),
    upload('fayda_back'),
    upload('selfie'),
  ]);

  const registerResponse = await request.post(`${apiBaseUrl}/auth/register`, {
    data: {
      firstName,
      lastName,
      phoneNumber,
      email,
      dateOfBirth: '1982-05-25',
      region: 'National',
      city: 'Addis Ababa',
      preferredBranchName: 'Bahir Dar Branch',
      password: '1234',
      confirmPassword: '1234',
      faydaFin,
      faydaQrData: `front:${front.storageKey}|back:${back.storageKey}|selfie:${selfie.storageKey}`,
      faydaFrontImage: front.storageKey,
      faydaBackImage: back.storageKey,
      consentAccepted: true,
      extractedFaydaData: {
        fullName,
        firstName,
        lastName,
        dateOfBirth: '1982-05-25',
        sex: 'Male',
        phoneNumber,
        nationality: 'United States',
        region: 'National',
        city: 'Addis Ababa',
        subCity: 'Bole',
        woreda: '07',
        faydaFin,
        serialNumber: `SN-${unique}`,
        cardNumber: `CARD-${unique}`,
        dateOfBirthCandidates: ['1982-05-25', '1990-02-02'],
        expiryDateCandidates: ['2025-06-30', '2033-03-09'],
        reviewRequiredFields: ['dateOfBirth', 'expiryDate'],
        extractionMethod: 'playwright_e2e',
      },
    },
  });

  expect(registerResponse.ok()).toBeTruthy();
  const registration = (await registerResponse.json()) as { customerId: string };

  await page.goto('/');
  await expect(page.getByText('Secure Head Office Staff Login')).toBeVisible();
  await page.getByRole('button', { name: 'Sign In' }).click();

  await expect(page.getByRole('heading', { name: 'Head Office Command Center' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Manager navigation' }).getByRole('button', { name: /KYC Queue/i }).click();
  await expect(page.getByRole('heading', { name: 'Onboarding Review Queue' })).toBeVisible();

  const caseRow = page.getByRole('row').filter({ hasText: registration.customerId });
  await expect(caseRow).toContainText(fullName);

  await caseRow.getByRole('button', { name: 'Review evidence' }).click();

  await expect(page.getByText(`Evidence Review · ${fullName}`)).toBeVisible();
  await expect(page.getByText('fayda_front.png')).toBeVisible();
  await expect(page.getByText('fayda_back.png')).toBeVisible();
  await expect(page.getByText('selfie.png')).toBeVisible();
  await expect(page.getByText('playwright_e2e')).toBeVisible();

  await caseRow.getByRole('button', { name: 'Approve' }).click();

  await expect(
    page.getByRole('row').filter({ hasText: registration.customerId }),
  ).toHaveCount(0);
});
