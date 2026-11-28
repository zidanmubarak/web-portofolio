import { expect, test } from "@playwright/test";
import {
  gotoHome,
  gotoPath,
  horizontalOverflow,
  expectNoHorizontalOverflow,
  readableText,
  skipLoader,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await skipLoader(page);
});

test.describe("selected work stage", () => {
  test("keeps a sticky plate and swaps it as the index scrolls", async ({
    page,
  }) => {
    await gotoHome(page);
    await page.evaluate(() => {
      const el = document.getElementById("work");
      window.scrollTo(0, (el?.getBoundingClientRect().top ?? 0) + window.scrollY);
    });
    await page.waitForTimeout(900);

    const start = await page.evaluate(() => ({
      rows: document.querySelectorAll("[data-stage-row]").length,
      pin: document.getElementById("work")?.dataset.pinState,
      title: document.querySelector("#work aside h3")?.textContent?.trim(),
      sticky: getComputedStyle(
        document.querySelector<HTMLElement>("#work aside > div")!
      ).position,
      counter: Array.from(document.querySelectorAll<HTMLElement>("#work p"))
        .map((p) => p.textContent?.trim())
        .find((text) => /^\d{2} \/ 07$/.test(text ?? "")),
    }));
    expect(start.rows).toBe(7);
    expect(start.pin).toBeUndefined();
    expect(start.sticky).toBe("sticky");
    expect(start.counter).toBe("01 / 07");

    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 1.4));
    await page.waitForTimeout(1000);

    const middle = await page.evaluate(() => ({
      title: document.querySelector("#work aside h3")?.textContent?.trim(),
      counter: Array.from(document.querySelectorAll<HTMLElement>("#work p"))
        .map((p) => p.textContent?.trim())
        .find((text) => /^\d{2} \/ 07$/.test(text ?? "")),
      progress: getComputedStyle(
        document.querySelector<HTMLElement>("#work aside .bg-accent")!
      ).transform,
    }));
    expect(middle.title).not.toBe(start.title);
    expect(middle.counter).toMatch(/^0[2-7] \/ 07$/);
    expect(middle.progress).not.toBe("none");

    // The stage must not trap the page; the footer remains reachable.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(700);
    await expect(page.locator("#footer")).toBeInViewport();
  });

  test("stacks below 1024 px with no pin and no horizontal overflow", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 900, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await gotoHome(page);
      const state = await page.evaluate(() => {
        const section = document.getElementById("work")!;
        const rows = Array.from(
          document.querySelectorAll<HTMLElement>("[data-stage-row]")
        );
        const boxes = rows.map((row) => row.getBoundingClientRect());
        return {
          pin: section.dataset.pinState,
          rows: rows.length,
          images: document.querySelectorAll("[data-stage-row] img").length,
          aside: getComputedStyle(
            document.querySelector<HTMLElement>("#work aside")!
          ).display,
          distinctLefts: new Set(boxes.map((box) => Math.round(box.left))).size,
        };
      });
      expect(state.pin, `${viewport.width}px`).toBeUndefined();
      expect(state.rows).toBe(7);
      expect(state.images).toBe(7);
      expect(state.aside, `${viewport.width}px`).toBe("none");
      expect(state.distinctLefts, `${viewport.width}px`).toBe(1);
      expectNoHorizontalOverflow(await horizontalOverflow(page));
    }
  });

  test("each row keeps a readable 16/10 frame at tablet widths", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoHome(page);
    const frames = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-stage-row]")).map(
        (row) => {
          const media = row.querySelector("img")?.parentElement;
          if (!media) return null;
          const rect = media.getBoundingClientRect();
          return {
            slug: row.querySelector("a")?.getAttribute("href") ?? "?",
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            ratio: Number((rect.width / rect.height).toFixed(2)),
          };
        }
      )
    );
    expect(frames.filter(Boolean)).toHaveLength(7);
    for (const frame of frames) {
      if (!frame) continue;
      expect(
        frame.ratio,
        `${frame.slug}: ${frame.width}×${frame.height} = ${frame.ratio}:1`
      ).toBeLessThanOrEqual(1.9);
      expect(frame.ratio).toBeGreaterThanOrEqual(1.5);
    }
  });

  test("every project row is reachable by keyboard", async ({ page }) => {
    await gotoHome(page);
    const rows = page.locator("[data-stage-row]");
    await expect(rows).toHaveCount(7);

    for (let index = 0; index < 7; index += 1) {
      const link = rows.nth(index).locator('a[href^="/work/"]').first();
      await link.focus();
      await expect(link).toBeFocused();
    }
  });

  test("work index lists seven projects including Siwah", async ({ page }) => {
    await gotoPath(page, "/work");
    const links = page.locator('a[href^="/work/"]');
    await expect(links).toHaveCount(7);
    const titles = await page
      .locator('a[href^="/work/"] h2, a[href^="/work/"] h3')
      .allInnerTexts();
    expect(titles.length).toBeGreaterThanOrEqual(7);
    for (const title of [
      "Siwah",
      "Jawi OCR",
      "Pacu Pintar",
      "Memory Vault AI",
      "NusantaraGo",
      "Guest Book System",
      "Climate × Agriculture",
    ]) {
      expect(await page.getByText(title, { exact: true }).count(), title).toBeGreaterThan(0);
    }
    await page.locator('a[href="/work/siwah"]').first().click();
    await page.waitForURL(/\/work\/siwah$/);
    await expect(page.locator("h1")).toContainText("Siwah");
  });

  test("case study has structured meta, result, evidence figures and sources", async ({
    page,
  }) => {
    await gotoPath(page, "/work/jawi-ocr");
    const h1 = page.locator("h1");
    await expect(h1).toContainText(/Jawi/i);

    const text = await readableText(page, "main");
    for (const token of [
      "17.35",
      "82.51",
      "QLoRA",
      "Result",
      "Sources",
    ]) {
      expect(text, token).toContain(token);
    }

    await expect(page.locator("figure")).not.toHaveCount(0);
    const figuresWithoutCaption = await page.evaluate(() =>
      Array.from(document.querySelectorAll("figure")).filter(
        (figure) => !figure.querySelector("figcaption")
      ).length
    );
    expect(figuresWithoutCaption).toBe(0);

    const external = page.locator('main a[target="_blank"]');
    expect(await external.count()).toBeGreaterThan(0);
    for (const link of await external.all()) {
      expect(await link.getAttribute("rel")).toContain("noopener");
    }
  });
});
