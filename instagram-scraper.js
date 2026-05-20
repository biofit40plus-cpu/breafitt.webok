const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

async function downloadFile(context, url, filePath) {
  const response = await context.request.get(url);
  if (!response.ok()) {
    throw new Error(`Download failed ${url}: ${response.status()}`);
  }
  const buffer = await response.body();
  await fs.promises.writeFile(filePath, buffer);
}

function parseNumber(value) {
  if (!value) return null;
  const cleaned = value.replace(/[,\.\s]+/g, '').replace(/m/i, '000000').replace(/k/i, '000');
  const digits = cleaned.match(/\d+/g);
  if (!digits) return null;
  return parseInt(digits.join(''), 10);
}

async function run(handle) {
  const outputDir = path.join(__dirname, 'assets', 'instagram');
  await fs.promises.mkdir(outputDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36' });
  const page = await context.newPage();
  const url = `https://www.instagram.com/${handle}/`;

  try {
    const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    if (!response || !response.ok()) {
      throw new Error(`Unable to load profile page: ${response ? response.status() : 'no response'}`);
    }

    try {
      const cookieButton = await page.$('button:has-text("Only allow essential cookies")');
      if (cookieButton) await cookieButton.click();
    } catch (_) {}

    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1500);

    const profile = await page.evaluate(() => {
      const meta = (selector) => document.querySelector(selector)?.content || null;
      const getText = (selector) => document.querySelector(selector)?.textContent?.trim() || null;
      const unique = (arr) => [...new Set(arr.filter(Boolean))];

      const ogTitle = meta('meta[property="og:title"]');
      const ogDescription = meta('meta[property="og:description"]');
      const ogImage = meta('meta[property="og:image"]');
      const name = getText('header section h1') || getText('header section div h1') || ogTitle?.split('(@')[0]?.trim();
      const username = ogTitle?.match(/\(@(.+?)\)/)?.[1] || getText('header section h2') || null;
      const bio = getText('header section div.-vDIg span') || getText('header section div.-vDIg div span') || null;
      const category = getText('header section h2') || getText('header section div.-vDIg span a') || null;
      const stats = Array.from(document.querySelectorAll('header section ul li span')).map((el) => el.getAttribute('title') || el.textContent || '').map((text) => text.trim()).filter(Boolean);
      const statLabels = ['Posts', 'Followers', 'Following'];
      const profiles = unique(Array.from(document.querySelectorAll('article img')).map((img) => img.src || img.currentSrc || '').concat(Array.from(document.querySelectorAll('img[srcset]')).map((img) => img.currentSrc || img.src || '')));
      const images = profiles.filter((src) => src && src.includes('cdninstagram')).slice(0, 12);
      const externalLink = document.querySelector('header section div.-vDIg a')?.href || document.querySelector('a[href*="http"]')?.href || null;

      return {
        name,
        username,
        bio,
        category,
        stats,
        images,
        externalLink,
        ogDescription,
        ogImage,
      };
    });

    const stats = {
      posts: null,
      followers: null,
      following: null,
    };
    if (profile.stats.length >= 3) {
      stats.posts = parseNumber(profile.stats[0]);
      stats.followers = parseNumber(profile.stats[1]);
      stats.following = parseNumber(profile.stats[2]);
    }

    const profilePic = profile.ogImage;
    if (profilePic) {
      const profilePath = path.join(outputDir, 'profile.jpg');
      await downloadFile(context, profilePic, profilePath);
    }

    const downloaded = [];
    for (let i = 0; i < profile.images.length; i += 1) {
      const imgUrl = profile.images[i];
      const target = path.join(outputDir, `post-${i + 1}.jpg`);
      try {
        await downloadFile(context, imgUrl, target);
        downloaded.push({ index: i + 1, url: imgUrl, file: target });
      } catch (err) {
        // ignore individual download errors
      }
    }

    await browser.close();

    const result = {
      handle,
      url,
      name: profile.name,
      username: profile.username || handle,
      bio: profile.bio,
      category: profile.category,
      ogDescription: profile.ogDescription,
      rawStats: profile.stats,
      stats,
      externalLink: profile.externalLink,
      profilePicture: profilePic ? 'assets/instagram/profile.jpg' : null,
      downloadedImages: downloaded.map((item) => `assets/instagram/post-${item.index}.jpg`),
      rawImageCount: profile.images.length,
      note: downloaded.length === 0 ? 'No se descargaron imágenes automáticas. Revisa manualmente en assets/instagram/' : null,
    };

    const resultPath = path.join(__dirname, 'scrape-result.json');
    await fs.promises.writeFile(resultPath, JSON.stringify(result, null, 2), 'utf8');

    return result;
  } catch (err) {
    await browser.close();
    throw err;
  }
}

(async () => {
  const handle = process.argv[2];
  if (!handle) {
    console.error('Usage: node instagram-scraper.js <instagram-handle>');
    process.exit(1);
  }

  try {
    const result = await run(handle.replace(/^@/, ''));
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('ERROR:', error.message || error);
    process.exit(1);
  }
})();
