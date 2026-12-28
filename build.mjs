// Builds cayken.io's blog: posts/<slug>.md becomes /blog/<slug>/, plus /blog/ (the studio's posts,
// then the latest from Haven's and iWill's blogs, linking to them), the "From the blog" part of the
// home page, and sitemap.xml. Run it, then commit and push (GitHub Pages serves the folder):
//
//   npm install   (once: marked)
//   node build.mjs
//
// The apps' posts are read from their own site folders on this machine (D:/haven/web/posts and
// D:/iwill-legal-site/posts): only what those sites show (no drafts, nothing dated ahead).
// Front matter: title, description, date (YYYY-MM-DD), author ("CayKen" or "Haven Team"), app
// ("studio", "haven"), hero (optional: a 1200×630 picture's path on this site, e.g. /blog/<slug>/hero.jpg,
// shown above the post and used as its social preview); draft: true hides a post.
import fs from 'node:fs';
import { marked } from 'marked';

const DOMAIN = 'https://cayken.io';
const today = new Date().toISOString().slice(0, 10);
const APPS = [
  { key: 'haven', name: 'Haven', site: 'https://gohaven.app', posts: 'D:/haven/web/posts', color: '#163C8F' },
  { key: 'iwill', name: 'iWill', site: 'https://getiwill.app', posts: 'D:/iwill-legal-site/posts', color: '#0F9D7A' },
];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const longDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function read(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const data = Object.fromEntries(
    m[1].split('\n').filter((l) => l.includes(':')).map((line) => {
      const i = line.indexOf(':');
      return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1')];
    }),
  );
  const slug = file.split('/').pop().replace(/\.md$/, '');
  return { slug, ...data, body: m[2] };
}
const shown = (p) => p.draft !== 'true' && p.title && p.date && p.date <= today;
const newest = (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
const list = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => read(`${dir}/${f}`)) : []);

const posts = list('posts').filter(shown).sort(newest);
for (const p of posts) if (!/^[a-z0-9-]{3,80}$/.test(p.slug)) throw new Error(`posts/${p.slug}: lowercase letters, digits and dashes`);
const fromApps = APPS.map((app) => ({ ...app, items: list(app.posts).filter(shown).sort(newest).slice(0, 6) }));

const STYLE = `:root{--bg:#FAF8F4;--card:#fff;--ink:#17191B;--soft:#55595E;--muted:#8A8F94;--line:#E9E5DD}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif}
a{color:inherit}.wrap{max-width:980px;margin:0 auto;padding:0 24px}
header{display:flex;align-items:center;gap:12px;padding:28px 0}header a{display:flex;align-items:center;gap:12px;text-decoration:none}header nav{margin-left:auto;display:flex;gap:20px}header nav a{color:var(--soft);font-weight:600;font-size:15px}
.mark{width:36px;height:36px;border-radius:10px;background:var(--ink);color:var(--bg);display:grid;place-items:center;font-weight:800;font-size:18px}.name{font-weight:800;font-size:20px;letter-spacing:-.01em}
main{max-width:720px;margin:24px auto 64px}
h1{font-size:clamp(32px,5vw,46px);line-height:1.1;letter-spacing:-.02em;margin:8px 0 14px}
h2{font-size:23px;line-height:1.25;margin:34px 0 8px;letter-spacing:-.01em}h3{font-size:19px;margin:24px 0 6px}
.meta{color:var(--muted);font-size:14px;font-weight:600;margin:0}
.lede{font-size:19px;color:var(--soft);margin:0 0 28px}
blockquote{margin:18px 0;padding:4px 18px;border-left:4px solid var(--ink);color:var(--soft)}
table{width:100%;border-collapse:collapse;font-size:15px;display:block;overflow-x:auto}th,td{text-align:left;vertical-align:top;padding:10px 8px;border-bottom:1px solid var(--line)}
.kicker{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:700;margin:40px 0 12px}
.posts{list-style:none;padding:0;margin:0;display:grid;gap:12px}
.posts a{display:block;text-decoration:none;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px;transition:transform .15s ease,box-shadow .15s ease}
.posts a:hover{transform:translateY(-2px);box-shadow:0 10px 30px rgba(23,25,27,.08)}
.posts b{display:block;font-size:18px;line-height:1.3;margin-bottom:4px}.posts span{color:var(--soft);font-size:15px}.posts small{display:block;color:var(--muted);font-size:13px;font-weight:600;margin-top:8px}
.tag{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:8px;vertical-align:1px}
article{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:30px 28px}
.by{color:var(--soft);font-size:15px;margin:0 0 20px}
.hero{display:block;width:100%;height:auto;aspect-ratio:1200/630;border-radius:14px;margin:0 0 24px}
footer{padding:28px 0 48px;color:var(--muted);font-size:14px;display:flex;flex-wrap:wrap;gap:10px 22px}footer a{color:var(--muted);text-decoration:none;font-weight:600}footer span{margin-right:auto}
@media (max-width:640px){article{padding:22px 18px}}
@media (prefers-reduced-motion:reduce){.posts a{transition:none}.posts a:hover{transform:none}}`;

const icon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%2317191B'/%3E%3Ctext x='32' y='43' font-family='Arial,sans-serif' font-size='30' font-weight='700' fill='%23FAF8F4' text-anchor='middle'%3EC%3C/text%3E%3C/svg%3E`;
const head = ({ title, description, url, type = 'website', ld, image }) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="${type}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="CayKen">${image ? `<meta property="og:image" content="${DOMAIN}${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${DOMAIN}${image}">` : ''}
<meta name="theme-color" content="#FAF8F4"><link rel="icon" href="${icon}">${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
<style>${STYLE}</style></head><body><div class="wrap">
<header><a href="/" aria-label="CayKen home"><span class="mark" aria-hidden="true">C</span><span class="name">CayKen</span></a><nav><a href="/#apps">Apps</a><a href="/blog/">Blog</a></nav></header>`;
const foot = `<footer><span>© ${new Date().getFullYear()} CayKen</span><a href="/blog/">Blog</a><a href="https://gohaven.app/blog/">Haven blog</a><a href="https://getiwill.app/blog/">iWill blog</a></footer></div></body></html>`;

const appOf = (p) => APPS.find((a) => a.key === p.app);
const studioItem = (p) =>
  `<li><a href="/blog/${p.slug}/"><b>${esc(p.title)}</b><span>${esc(p.description)}</span><small>${appOf(p) ? `<i class="tag" style="background:${appOf(p).color}"></i>` : ''}${esc(p.author || 'CayKen')} · ${longDate(p.date)}</small></a></li>`;
const appItem = (app) => (p) =>
  `<li><a href="${app.site}/blog/${p.slug}/"><b>${esc(p.title)}</b><span>${esc(p.description)}</span><small><i class="tag" style="background:${app.color}"></i>${app.name} blog · ${longDate(p.date)}</small></a></li>`;
const appSections = (except) =>
  fromApps
    .filter((app) => app.items.length && app.key !== except)
    .map((app) => `<p class="kicker">From the <a href="${app.site}/blog/">${app.name} blog</a></p><ul class="posts">${app.items.slice(0, 3).map(appItem(app)).join('')}</ul>`)
    .join('');

fs.mkdirSync('blog', { recursive: true });
const org = { '@type': 'Organization', name: 'CayKen', url: `${DOMAIN}/` };
for (const p of posts) {
  const url = `${DOMAIN}/blog/${p.slug}/`;
  const app = appOf(p);
  const author = p.author === 'Haven Team' ? { '@type': 'Organization', name: 'Haven Team', url: 'https://gohaven.app/about/', parentOrganization: org } : org;
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated ?? p.date, mainEntityOfPage: url, author, publisher: org, ...(p.hero ? { image: `${DOMAIN}${p.hero}` } : {}) };
  // Below each post: the app's own blog first (a Haven post leads to Haven's), then the others.
  const more = [
    ...(app ? fromApps.filter((a) => a.key === app.key && a.items.length).map((a) => `<p class="kicker">More from the <a href="${a.site}/blog/">${a.name} blog</a></p><ul class="posts">${a.items.slice(0, 3).map(appItem(a)).join('')}</ul>`) : []),
    appSections(app?.key),
  ].join('');
  fs.mkdirSync(`blog/${p.slug}`, { recursive: true });
  fs.writeFileSync(
    `blog/${p.slug}/index.html`,
    head({ title: `${p.title} · CayKen`, description: p.description, url, type: 'article', ld, image: p.hero }) +
      `<main><article><p class="meta">${longDate(p.date)}</p><h1>${esc(p.title)}</h1><p class="by">By ${app ? `<a href="${app.site}/about/">${esc(p.author)}</a>` : esc(p.author || 'CayKen')}${app ? ` · <a href="${app.site}/">${app.name}</a>, a CayKen app` : ''}</p>${p.hero ? `<img class="hero" src="${esc(p.hero)}" width="1200" height="630" alt="">` : ''}${marked.parse(p.body)}</article>${more}</main>` +
      foot,
  );
}
fs.writeFileSync(
  'blog/index.html',
  head({ title: 'The CayKen blog: how we build small, useful apps', description: 'Notes from CayKen, the small studio behind Haven and iWill: how we build, why our apps work the way they do, and the latest from each app’s blog.', url: `${DOMAIN}/blog/` }) +
    `<main><p class="kicker" style="margin-top:0">The CayKen blog</p><h1>Notes from a small studio</h1><p class="lede">How we build, why our apps work the way they do, and the latest from Haven and iWill.</p>${
      posts.length ? `<ul class="posts">${posts.map(studioItem).join('')}</ul>` : ''
    }${appSections()}</main>` +
    foot,
);

// The home page's "From the blog": between the markers, rewritten each build.
const home = fs.readFileSync('index.html', 'utf8');
const start = '<!-- blog:start -->';
const end = '<!-- blog:end -->';
if (home.includes(start) && home.includes(end)) {
  const block = `${start}\n  <h3>From the blog</h3>\n  <ul class="posts">${posts.slice(0, 3).map(studioItem).join('')}</ul>\n  <p class="all"><a href="/blog/">All posts, and the latest from Haven and iWill →</a></p>\n  ${end}`;
  fs.writeFileSync('index.html', home.slice(0, home.indexOf(start)) + block + home.slice(home.indexOf(end) + end.length));
}

const pages = [['', today], ['blog/', posts[0]?.date ?? today], ...posts.map((p) => [`blog/${p.slug}/`, p.updated ?? p.date])];
fs.writeFileSync(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([pg, d]) => `  <url><loc>${DOMAIN}/${pg}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`,
);
console.log(`built: ${posts.length} post(s), blog index with ${fromApps.map((a) => `${a.items.length} ${a.name}`).join(' + ')} linked, sitemap.xml`);
