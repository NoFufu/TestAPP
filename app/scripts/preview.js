/**
 * Vorschau im Handyformat (Web-Export + Chromium, iPhone 14). Für Claude und für dich.
 * Aufruf (aus app/):  node scripts/preview.js [ausgabeordner]
 * Zeigt Home, Suche, Freunde, Gemerkt, Profil in Dunkel und Hell als PNG. Karten sind Platzhalter (Web hat keine native Karte).
 * Hinweise: Web ist nicht iOS. Schatten/Leuchten, Haptik, Karte und Schriften können abweichen; Layout, Farben, Abstände stimmen.
 */
const { execSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const out = path.resolve(process.argv[2] || 'preview-out');
const dist = path.join(out, '_web');
fs.mkdirSync(out, { recursive: true });
execSync(`CI=1 npx expo export --platform web --output-dir "${dist}"`, { stdio: 'ignore' });

// kleiner Server mit Rückfall auf index.html (Single-Page-App)
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  let f = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);

(async () => {
  const port = server.address().port;
  const b = await chromium.launch();
  for (const scheme of ['dark', 'light']) {
    const ctx = await b.newContext({ ...devices['iPhone 14'], colorScheme: scheme });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log('Fehler:', String(e).slice(0, 200)));
    await p.goto(`http://localhost:${port}/`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    const shot = (name) => p.screenshot({ path: path.join(out, `${name}-${scheme}.png`) });
    await shot('1-home');
    await p.mouse.move(200, 500); await p.mouse.wheel(0, 700); await p.waitForTimeout(600);
    await shot('2-home-gescrollt');
    await p.mouse.wheel(0, -2000); await p.waitForTimeout(400);
    // Barcelona: Guide-Kachel im Feed und die Guide-Seite
    await p.getByLabel(/Stadt: Bielefeld/).first().click().catch(() => {});
    await p.waitForTimeout(1800); await shot('2b-home-barcelona');
    const guide = p.getByLabel(/^Guide:/).first();
    if (await guide.count()) {
      await guide.click(); await p.waitForTimeout(2500); await shot('2c-guide');
      await p.mouse.move(200, 500); await p.mouse.wheel(0, 900); await p.waitForTimeout(800); await shot('2d-guide-spots');
      await p.getByLabel('Schließen').first().click().catch(() => {}); await p.waitForTimeout(600);
    }
    await p.getByLabel(/Stadt: Barcelona/).first().click().catch(() => {}); await p.waitForTimeout(1200);
    await p.getByLabel('Suchen und filtern').first().click().catch(() => {});
    await p.waitForTimeout(1200); await shot('3-suche');
    await p.getByLabel('Schließen').first().click().catch(() => {}); await p.waitForTimeout(600);
    for (const [label, name] of [['Freunde und Nachrichten', '4-freunde'], ['Gemerkte Spots', '5-gemerkt'], ['Profil', '6-profil']]) {
      await p.getByLabel(label).first().click().catch(() => {});
      await p.waitForTimeout(1200); await shot(name);
    }
    await ctx.close();
  }
  await b.close(); server.close();
  console.log('Fertig:', out);
})();
