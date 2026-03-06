/**
 * LinkedIn Saved Posts Scraper — uses Playwright to automate login
 * and scrape the user's saved posts from LinkedIn.
 *
 * DISCLAIMER: This scraper is intended for personal use only to access
 * your own saved posts. Web scraping may conflict with LinkedIn's Terms
 * of Service. Use responsibly and only for your own account data.
 *
 * LinkedIn does not provide a public API for saved posts, making
 * browser automation the only programmatic option.
 */

import { chromium } from "playwright";

export interface LinkedInPost {
  externalId: string;
  authorName: string;
  authorHandle: string;
  content: string;
  url: string;
  mediaUrls: string[];
  savedAt: Date;
}

export async function scrapeLinkedInSavedPosts(
  email: string,
  password: string
): Promise<LinkedInPost[]> {
  const browser = await chromium.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    viewport: { width: 1280, height: 800 },
  });

  const page = await context.newPage();

  // Remove webdriver fingerprint
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
  });

  const posts: LinkedInPost[] = [];

  try {
    // Step 1: Log in
    await page.goto("https://www.linkedin.com/login", {
      waitUntil: "networkidle",
    });
    await page.fill("#username", email);
    await page.fill("#password", password);
    await page.click('[type="submit"]');

    // Wait for feed or checkpoint
    await page.waitForURL(
      (url) =>
        url.href.includes("/feed") ||
        url.href.includes("/checkpoint") ||
        url.href.includes("/uas/login"),
      { timeout: 15000 }
    );

    const currentUrl = page.url();
    if (
      currentUrl.includes("/checkpoint") ||
      currentUrl.includes("/uas/login")
    ) {
      throw new Error(
        "LinkedIn requires additional verification (CAPTCHA or 2FA). " +
          "Please log in manually once to clear the verification, then try again."
      );
    }

    // Step 2: Navigate to saved posts
    await page.goto("https://www.linkedin.com/my-items/saved-posts/", {
      waitUntil: "networkidle",
    });

    // Step 3: Scroll to load all saved posts
    let previousHeight = 0;
    let scrollAttempts = 0;
    const MAX_SCROLLS = 20;

    while (scrollAttempts < MAX_SCROLLS) {
      await page.evaluate(() =>
        window.scrollTo(0, document.body.scrollHeight)
      );
      await page.waitForTimeout(2000);

      const newHeight = await page.evaluate(() => document.body.scrollHeight);
      if (newHeight === previousHeight) break;
      previousHeight = newHeight;
      scrollAttempts++;
    }

    // Step 4: Extract post data
    const postElements = await page.$$(".entity-result__item, .saved-posts__item, [data-urn]");

    if (postElements.length === 0) {
      // Fallback: try the generic post card selector
      const items = await page.$$eval(
        ".scaffold-finite-scroll__content > div",
        (elements) =>
          elements.map((el) => {
            const urnAttr =
              el.getAttribute("data-urn") ||
              el.querySelector("[data-urn]")?.getAttribute("data-urn") ||
              "";

            const authorEl =
              el.querySelector(".entity-result__title-text") ||
              el.querySelector(".update-components-actor__name") ||
              el.querySelector(".feed-shared-actor__name");

            const contentEl =
              el.querySelector(".entity-result__summary") ||
              el.querySelector(".update-components-text") ||
              el.querySelector(".feed-shared-update-v2__description");

            const linkEl =
              el.querySelector("a.app-aware-link") ||
              el.querySelector("a[href*='/posts/']") ||
              el.querySelector("a[href*='/feed/update/']");

            const imgEls = Array.from(
              el.querySelectorAll("img.ivm-view-attr__img--centered, img.feed-shared-image__image")
            ) as HTMLImageElement[];

            return {
              urn: urnAttr,
              authorName: authorEl?.textContent?.trim() ?? "",
              content: contentEl?.textContent?.trim() ?? "",
              url: linkEl?.getAttribute("href") ?? "",
              mediaUrls: imgEls
                .map((img) => img.src)
                .filter((s) => s && !s.includes("ghost")),
            };
          })
      );

      for (const item of items) {
        if (!item.content && !item.authorName) continue;

        const externalId =
          item.urn ||
          item.url ||
          `li-${Date.now()}-${Math.random().toString(36).slice(2)}`;

        posts.push({
          externalId,
          authorName: item.authorName || "LinkedIn User",
          authorHandle: "",
          content: item.content || "[No text content]",
          url: item.url.startsWith("http")
            ? item.url
            : `https://www.linkedin.com${item.url}`,
          mediaUrls: item.mediaUrls,
          savedAt: new Date(),
        });
      }
    } else {
      // Use structured post elements when available
      for (const el of postElements) {
        const urn = (await el.getAttribute("data-urn")) ?? "";

        const authorName =
          (
            await el
              .$(
                ".entity-result__title-text, .update-components-actor__name"
              )
              .then((e) => e?.textContent())
          )?.trim() ?? "LinkedIn User";

        const content =
          (
            await el
              .$(
                ".entity-result__summary, .update-components-text"
              )
              .then((e) => e?.textContent())
          )?.trim() ?? "";

        const href =
          (await el
            .$("a.app-aware-link")
            .then((a) => a?.getAttribute("href"))) ?? "";

        const url = href.startsWith("http")
          ? href
          : `https://www.linkedin.com${href}`;

        const imgSrcs = await el.$$eval("img", (imgs) =>
          (imgs as HTMLImageElement[])
            .map((i) => i.src)
            .filter((s) => s && !s.includes("ghost"))
        );

        posts.push({
          externalId:
            urn || url || `li-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          authorName,
          authorHandle: "",
          content: content || "[No text content]",
          url,
          mediaUrls: imgSrcs,
          savedAt: new Date(),
        });
      }
    }
  } finally {
    await browser.close();
  }

  // Deduplicate by externalId
  const seen = new Set<string>();
  return posts.filter((p) => {
    if (seen.has(p.externalId)) return false;
    seen.add(p.externalId);
    return true;
  });
}
