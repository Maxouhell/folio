import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('native links, console and browser history share the router', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Maxime');
    await page.getByRole('button', { name: 'Entrée suivante', exact: true }).click();
    await expect(page.locator('[data-entry]').first()).toBeFocused();
    await page.getByRole('button', { name: 'A — Ouvrir', exact: false }).click();
    await expect(page).toHaveURL((url) => url.hash === '#/profil');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Profil/');
    await page
        .getByRole('link', { name: /Maxime Flahou/ })
        .last()
        .click();
    await expect(page).toHaveURL((url) => url.hash === '#/profil/maxime');
    await page.getByRole('button', { name: 'B — Revenir', exact: false }).click();
    await expect(page).toHaveURL((url) => url.hash === '#/profil');
    await page.goBack();
    await expect(page).toHaveURL((url) => url.hash === '#/profil/maxime');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Maxime Flahou');
});

test('keyboard, skip link and deterministic return', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL((url) => url.hash === '#/competences');
    await expect(page.getByRole('main')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL((url) => url.hash === '#/');
});

test('direct routes, missing entries, empty data and network retry', async ({ page }) => {
    await page.goto('/#/experiences/hug');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('HUG');

    await page.goto('/#/experiences/unknown');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fichier introuvable');

    await page.goto('/#/unknown');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable');
    await page.route('**/configs/formations.json', (route) =>
        route.fulfill({ json: { title: 'Formations', intro: '', entries: [] } }),
    );

    await page.goto('/#/formations');
    await expect(page.getByText('Aucun fichier pour le moment.')).toBeVisible();
    await page.route('**/configs/contact.json', (route) => route.abort());

    await page.goto('/#/contact');
    await expect(page.getByRole('alert')).toBeVisible();
    await page.unroute('**/configs/contact.json');
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Contact/');
});
for (const width of [320, 390, 1280]) {
    test('accessible and no horizontal overflow at ' + width + 'px', async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        for (const route of ['/', '/#/competences', '/#/experiences/hug']) {
            await page.goto(route);
            await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
            await expect(page.getByText('Chargement…')).toHaveCount(0);
            await page.evaluate(() => document.fonts.ready);
            expect(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= window.innerWidth,
                ),
            ).toBeTruthy();
            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
                .analyze();
            expect(results.violations).toEqual([]);
        }

        await page.goto('/');
        await page.screenshot({ path: 'test-results/home-' + width + '.png', fullPage: true });
    });
}

for (const width of [320, 1280]) {
    test('fixed shell and keyboard scrolling at ' + width + 'px', async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });

        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        const screen = page.getByRole('main');
        const shell = page.locator('.console');
        const homeHeight = await shell.evaluate((el) => el.getBoundingClientRect().height);
        expect(await screen.evaluate((el) => el.clientHeight)).toBe(390);
        expect(
            await screen.evaluate((el) => el.offsetWidth - el.clientWidth),
        ).toBeGreaterThanOrEqual(14);
        expect(await screen.evaluate((el) => el.scrollHeight > el.clientHeight)).toBeTruthy();
        await screen.focus();
        for (let step = 0; step < 5; step++) {
            await page.keyboard.press('ArrowDown');
        }
        await expect(page.locator('[data-entry]').last()).toBeFocused();
        expect(await screen.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
        const visible = await page
            .locator('[data-entry]')
            .last()
            .evaluate((el) => {
                const entryBounds = el.getBoundingClientRect();
                const screenBounds = el.closest('main')!.getBoundingClientRect();

                return (
                    entryBounds.top >= screenBounds.top && entryBounds.bottom <= screenBounds.bottom
                );
            });
        expect(visible).toBeTruthy();

        await page.goto('/#/experiences/hug');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('HUG');
        expect(await shell.evaluate((el) => el.getBoundingClientRect().height)).toBeCloseTo(
            homeHeight,
            0,
        );
        expect(await screen.evaluate((el) => el.scrollTop)).toBe(0);
        await screen.focus();
        await page.keyboard.press('PageDown');
        await expect.poll(() => screen.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
        await page.getByRole('button', { name: 'Entrée suivante', exact: true }).click();
        expect(await screen.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
        await page.screenshot({ path: 'test-results/scroll-' + width + '.png', fullPage: true });
    });
}
