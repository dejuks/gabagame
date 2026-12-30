// Builds the finished website into dist/. Needs only Node 20.11 or newer: node build.mjs
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
import cfg from './site.config.mjs'; import { games as first } from './content.mjs'; import { games2 } from './content2.mjs'; import { games3, KINDS, cats } from './content3.mjs'; import { art as art1, hero } from './art.mjs'; import { art2, bay } from './art2.mjs'; import { art3, market } from './art3.mjs'; import { games4, cats4 } from './content4.mjs'; import { guides as guides1 } from './guides.mjs'; import { guides2 } from './guides2.mjs'; import { art4, fair } from './art4.mjs'; import { games5, cats5 } from './content5.mjs'; import { guides3 } from './guides3.mjs'; import { art5 } from './art5.mjs';
const games = [...first, ...games2, ...games3, ...games4, ...games5], art = { ...art1, ...art2, ...art3, ...art4, ...art5 }, guides = { ...guides1, ...guides2, ...guides3 };
const here = import.meta.dirname, preview = process.argv.includes('--preview'), out = path.join(here, preview ? 'preview' : 'dist');
fs.rmSync(out, { recursive: true, force: true }); for (const d of ['css', 'js', 'fonts', 'art', 'shots']) fs.mkdirSync(path.join(out, d), { recursive: true });
for (const d of ['css', 'js', 'fonts', 'shots']) for (const f of fs.readdirSync(path.join(here, 'src', d))) fs.copyFileSync(path.join(here, 'src', d, f), path.join(out, d, f));
for (const [k, v] of Object.entries(art)) fs.writeFileSync(path.join(out, 'art', k + '.svg'), v);
// ?v= changes whenever the file does, so a browser or host never pairs a new page with an old saved style or script
const asset = f => preview ? f : `${f}?v=${createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 8)}`;
// The AdSense tag, on every page except the not-found page, which has no content of its own. Game pages also get Google's H5 Games Ads settings once cfg.h5Ads is 'on' or 'test'.
const h5 = !preview && cfg.adsenseClient && /^(on|test)$/.test(cfg.h5Ads);
function adTag(game) {
  if (!cfg.adsenseClient || preview) return '';
  const play = h5 && game, attrs = play ? ` data-ad-frequency-hint="120s"${cfg.h5Ads === 'test' ? ' data-adbreak-test="on"' : ''}` : '';
  return `\n<script async${attrs} src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cfg.adsenseClient}" crossorigin="anonymous"></script>${play ? '\n<script>window.adsbygoogle = window.adsbygoogle || []; var adBreak = adConfig = function(o) { adsbygoogle.push(o); }</script>' : ''}`;
}
const N = cfg.name, base = cfg.url.replace(/\/$/, ''), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const mark = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#ffc93c"/><circle cx="27" cy="13" r="6" fill="#e63b23"/><path d="M0 26q12-10 22-3t18-3v9a11 11 0 0 1-11 11H11A11 11 0 0 1 0 29z" fill="#2f7a3a"/></svg>';
const icon = mark.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); fs.writeFileSync(path.join(out, 'favicon.svg'), icon);
const pages = [['about', 'About'], ['contact', 'Contact'], ['privacy', 'Privacy'], ['terms', 'Terms']];
// What the search looks through: name, type, kinds and a few other words people use for the same game
const ALSO = { 'puffin-pass': 'bird flying', 'dune-dasher': 'run', 'cookie-crumble': 'bricks', 'petal-swap': 'flowers jewels', 'bee-careful': 'mines bees', 'lily-leap': 'frog jump', 'totem-four': 'connect two player', 'parking-pickle': 'cars parking', 'coral-coast-rally': 'cars race', 'egg-hill-express': 'truck cars', 'starling-squadron': 'planes space airplane', 'croc-keeper': 'football soccer goalkeeper', 'dumpling-dojo': 'fight karate', 'garden-garrison': 'plants', 'ember-caves': 'mouse treasure', 'acorn-alley': 'squirrel run', 'jelly-drift': 'jellyfish io', 'boba-boss': 'tea shop', 'flapjack-ferry': 'pancakes restaurant food', 'ribbon-boutique': 'fashion clothes', 'crayon-cove': 'colouring drawing painting', 'number-nest': 'maths numbers school', 'penguin-puck': '2 player ice', 'sky-stacker': 'blocks building', 'tile-harbor': 'mahjong', 'solitaire-meadow': 'cards patience klondike', 'pair-parade': 'cards matching', 'word-lantern': 'words letters spelling', 'color-pour-lab': 'colour liquid', 'planet-plop': 'space planets', 'merge-orchard': 'numbers fruit', 'sudoku-sprout': 'numbers', 'neon-serpent': 'worm', 'bubble-lagoon': 'bubbles balls', 'block-burrow': 'blocks falling', 'sleigh-bell-drop': 'santa presents winter xmas', 'quiltberry-blocks': 'blocks', 'catnip-pinball': 'cats ball', 'bus-stop-shuffle': 'color colour animals', 'flamingo-hoops': 'ball', 'cactus-moto-trials': 'bike motorcycle race', 'moo-beam': 'ufo space cows farm', 'sprinkle-street-cakes': 'food baking', 'thistle-chess': '2 player', 'turnip-tanks': '2 player tank war', 'owlwood-archery': 'bow arrow target', 'moonbeam-bowling': 'ball', 'otter-canoe-canyon': 'boat water', 'clover-checkers': 'draughts 2 player', 'beaver-ballpark': 'ball bat', 'foghorn-fleet': 'sea battle boats navy', 'floodlight-football': 'soccer goal ball 3d realistic', 'lamplight-pool': 'billiards snooker cue balls 3d realistic 2 player' };
const kindName = Object.fromEntries(KINDS), kindsOf = g => (cats[g.slug] || cats4[g.slug] || cats5[g.slug]).split(' '), find = g => esc([g.name, g.type, ...kindsOf(g).map(k => kindName[k]), ALSO[g.slug] || ''].join(' ').toLowerCase());
const lens = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M16 16l5 5M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z"/></svg>';
// The list in the menu is one shared file, so the 53 names are not repeated in the text of every page
fs.writeFileSync(path.join(out, 'js', 'games.js'), `// Written by build.mjs: page, name, search words and picture of every game\nwindow.GAMES = ${JSON.stringify(games.map(g => [g.slug, g.name, find(g).replaceAll('&amp;', '&'), asset(`art/${g.slug}.svg`)]))};\n`);
const field = (id, hint) => `<div class="find">${lens}<input id="${id}" type="search" placeholder="${hint}" aria-label="Search games" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search"></div>`;
const poster = g => `<li${g.wide ? ' class="wide"' : ''} data-cats="${kindsOf(g).join(' ')}" data-find="${find(g)}"><a class="poster" href="${g.slug}.html" style="--g:${g.c.g};--gi:${g.c.gi}"><img src="${asset(`art/${g.slug}.svg`)}" alt="" width="400" height="300" loading="lazy"><div><h3>${g.name}</h3><p>${g.line}</p></div></a></li>`;
const link = (s, t, here) => `<a href="${s}.html"${s === here ? ' aria-current="page"' : ''}>${t}</a>`;
function page(slug, title, desc, body, { game, scripts = '', ld, noindex, image } = {}) {
  const u = base && `${base}/${slug === 'index' ? '' : slug + '.html'}`;
  fs.writeFileSync(path.join(out, slug + '.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>${preview ? `\n<meta name="claude:search" content="${esc(desc)} Part of ${N}, a colorful illustrated website with fifty-three original browser games, each on its own page.">` : ''}
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#2b1238">${noindex ? '\n<meta name="robots" content="noindex">' : ''}${u && !noindex ? `\n<link rel="canonical" href="${u}">\n<meta property="og:url" content="${u}">` : ''}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">${image && base ? `\n<meta property="og:image" content="${base}/${image}">` : ''}
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/bagel-fat-one.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/site.css')}">${noindex ? '' : adTag(game)}${ld ? `\n<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head>
<body${game ? ` data-game="${game.slug}"${h5 ? ' data-ads' : ''} style="--g:${game.c.g};--gi:${game.c.gi};--gp:${game.c.gp};--gl:${game.c.gl};--ga:${game.c.ga};--gt:${game.c.gt};--gv:${game.c.gv}"` : ''}>
<a class="skip" href="#main">Skip to content</a>
<div class="top"><div class="wrap"><a class="logo" href="index.html">${mark}${N}</a><nav aria-label="Main">${link('about', 'About', slug)}${link('contact', 'Contact', slug)}</nav><button id="menu-btn" type="button" aria-expanded="false" aria-controls="menu">${lens}All games</button></div>
<div id="menu" hidden>${field('menu-find', 'Search 53 games')}<p id="menu-none" role="status"></p><ul id="menu-list"></ul><ul class="pages"><li><a href="index.html">Home</a></li>${pages.map(([s, t]) => `<li>${link(s, t, slug)}</li>`).join('')}</ul></div></div>
<main id="main">
${body}
</main>
<footer><div class="wrap"><div><a class="logo" href="index.html">${mark}${N}</a><p>Fifty-three free games that run in your browser. No download and no account.</p></div>
<nav aria-label="Kinds of game"><ul><li><a href="index.html#games">All 53 games</a></li>${KINDS.filter(([, t]) => ['Puzzle', 'Board', 'Card', 'Racing', 'Sports', 'Strategy', 'Arcade'].includes(t)).map(([k, t]) => `<li><a href="index.html#kind-${k}">${t} games</a></li>`).join('')}</ul></nav>
<nav aria-label="Site"><ul class="one">${pages.map(([s, t]) => `<li>${link(s, t, slug)}</li>`).join('')}</ul></nav></div></footer>
<script src="${asset('js/games.js')}"></script>
<script src="${asset('js/menu.js')}"></script>${scripts}
</body>
</html>
`);
}
const byS = Object.fromEntries(games.map(g => [g.slug, g])), a = s => `<a href="${s}.html">${byS[s].name}</a>`;

const jpg = f => { const b = fs.readFileSync(f); let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc2) i += 2 + b.readUInt16BE(i + 2); return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; };
page('index', `${N}: 53 free browser games to play online`, 'Play 53 free browser games: football, pool, racing, shooting, puzzles, chess, pinball, dress up, sudoku, solitaire and more. No download, no sign-up, on phone or computer.', `
<section class="hero"><header><h1>Fifty-three free games to play in your browser</h1><p>Racing, chess, puzzles, cards, words and quick reflex games. Pick a place on the island and start.</p><a class="go" href="#games">Find a game</a></header>${hero}</section>
<section class="band new3d" id="new-games"><div class="wrap"><h2>New: two games in 3D</h2><p>These pictures are taken straight from the games.</p><ul>${games5.map(g => `<li><a href="${g.slug}.html"><img src="${asset(`shots/${g.slug}.jpg`)}" alt="${esc(guides[g.slug].shot[0])}" width="${jpg(path.join(out, `shots/${g.slug}.jpg`))[0]}" height="${jpg(path.join(out, `shots/${g.slug}.jpg`))[1]}"><div><h3>${g.name}</h3><p>${g.line}</p><span class="go">Play</span></div></a></li>`).join('')}</ul></div></section>
<section class="hero market fair"><header><h2>Sixteen games at the snow fair</h2><p>Hop into a cabin on the big wheel or catch a wagon on the little train.</p></header>${fair(games4)}</section>
<section class="band" id="games"><div class="wrap"><h2>Find a game</h2><div id="finder" hidden>${field('find', 'Try chess, cars or cake')}</div><div class="kinds" role="group" aria-label="Show games by kind" hidden><button type="button" data-kind="" aria-pressed="true">All 53</button>${KINDS.map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="shown"><p id="shown" aria-live="polite"></p><button id="wider" type="button" hidden></button></div><ul class="posters" id="all">${[...games5, ...games4, ...games3, ...first, ...games2].map(poster).join('')}</ul></div></section>
<section class="hero market"><header><h2>Games at the night market</h2><p>A rally, a dojo, a pancake boat and a lot of jellyfish.</p></header>${market(games3)}</section>
<section class="hero bay"><header><h2>More games across the bay</h2><p>Merging planets, a jumping frog, a lot full of cars and more.</p></header>${bay}</section>
<section class="band teal"><div class="wrap"><h2>How long have you got?</h2><ul class="time">
<li><b>A few minutes</b><p>${a('sky-stacker')} and ${a('puffin-pass')} take one button and about two minutes. Drive a trip in ${a('egg-hill-express')} or play one shootout in ${a('croc-keeper')}. ${a('neon-serpent')}, ${a('dune-dasher')} and ${a('lily-leap')} are just as quick, and ${a('word-lantern')} fits into a coffee queue.</p></li>
<li><b>A proper break</b><p>Play a match in ${a('floodlight-football')} or a frame in ${a('lamplight-pool')}, try a level or two of ${a('color-pour-lab')} or ${a('tile-harbor')}, untangle a lot in ${a('parking-pickle')}, clear a screen in ${a('bubble-lagoon')} or ${a('cookie-crumble')}, ride a track in ${a('cactus-moto-trials')}, or challenge someone nearby to ${a('penguin-puck')} or ${a('turnip-tanks')}.</p></li>
<li><b>A slow evening</b><p>Settle into a hard grid in ${a('sudoku-sprout')}, play the hard level in ${a('thistle-chess')}, deal a hand or three of ${a('solitaire-meadow')}, clear a large hive in ${a('bee-careful')}, hold twenty waves in ${a('garden-garrison')}, or see how long you can keep ${a('block-burrow')} from filling up.</p></li></ul></div></section>
<section class="band"><div class="wrap"><h2>Good to know before you play</h2><div class="two">
<div><h3>Nothing to install</h3><p>Every game is a web page. It opens on phones, tablets and computers with a current browser, and works with touch, mouse or keyboard.</p></div>
<div><h3>Your progress stays with you</h3><p>Best scores, levels and unfinished games are kept in your own browser. There is no account, so clearing your browser data also clears your scores.</p></div>
<div><h3>Made to be readable</h3><p>Bubbles, liquids and tiles carry symbols as well as colors. Moving effects are reduced if your device asks for less motion.</p></div>
<div><h3>A guide for every game</h3><p>Under each game you will find the full rules, a real screenshot, four practical tips and answers to common questions. There are test results too: see which <a href="word-lantern.html">first words</a> tell you the most, where to aim a <a href="croc-keeper.html">penalty</a>, or how far a <a href="turnip-tanks.html">turnip</a> flies.</p></div></div></div></section>`,
{ scripts: `\n<script src="${asset('js/kinds.js')}"></script>`, ld: { '@context': 'https://schema.org', '@type': 'WebSite', name: N, ...(base && { url: base + '/' }) } });

// Every game has a longer guide with a screenshot and measured numbers, see guides.mjs and guides2.mjs
const shot = slug => { const f = `shots/${slug}.jpg`, [w, h] = jpg(path.join(out, f)), [alt, text] = guides[slug].shot; return `<figure${h > w * 1.1 ? ' class="tall"' : ''}><img src="${asset(f)}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"><figcaption>${text}</figcaption></figure>`; };
for (const g of games) {
  const more = games.slice(games.indexOf(g) + 1).concat(games).filter(x => x !== g).slice(0, 4);
  page(g.slug, `${g.name}: free ${g.type.toLowerCase()} online | ${N}`, g.meta, `
<section class="field"><div class="play">
<header><h1>${g.name}</h1><p>${g.line}</p></header>
<div class="stage-box"><div class="stage" id="stage"></div><p id="say" aria-live="polite"></p></div>
<div class="hud"><dl class="stats">${g.ui.stats.map(([i, l]) => `<div><dt>${l}</dt><dd id="s-${i}">0</dd></div>`).join('')}</dl><div class="btns">${g.ui.btns.map(([i, l, m]) => `<button type="button" id="${i}"${m ? ' class="main"' : ''}${i === 'notes' ? ' aria-pressed="false"' : ''}>${l}</button>`).join('')}${g.ui.extra}<button type="button" id="sound">Sound on</button></div></div>
<div class="keys"><h2>Controls</h2><dl>${g.keys.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div>
</div><noscript><p>This game needs JavaScript. Please turn it on in your browser settings.</p></noscript></section>
<section class="band"><div class="guide"><article>
<h2>About ${g.name}</h2>${g.intro.map(p => `<p>${p}</p>`).join('')}${guides[g.slug] ? shot(g.slug) : ''}
<h2>How to play ${g.name}</h2><ol>${g.how.map(p => `<li>${p}</li>`).join('')}</ol>${guides[g.slug]?.html ?? ''}
<h2>${['sudoku-sprout', 'solitaire-meadow'].includes(g.slug) ? 'Time and results' : `Scoring in ${g.name}`}</h2><p>${g.score}</p>
<h2>Four tips for ${g.name}</h2>${g.tips.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}
<h2>Questions about ${g.name}</h2>${g.faq.map(([q, p]) => `<details><summary>${q}</summary><p>${p}</p></details>`).join('')}
</article><aside class="fact"><img src="${asset(`art/${g.slug}.svg`)}" alt="${g.name} illustration" width="400" height="300" loading="lazy"><dl><dt>Type</dt><dd>${g.type}</dd><dt>One game takes</dt><dd>${g.time}</dd><dt>Main skill</dt><dd>${g.skill}</dd><dt>Good for</dt><dd>${g.best}</dd></dl></aside></div></section>
<section class="band sun more"><div class="wrap"><h2>Play something else</h2><ul class="posters">${more.map(poster).join('')}</ul></div></section>`,
  { game: g, image: guides[g.slug] && `shots/${g.slug}.jpg`, scripts: `\n<script src="${asset('js/play.js')}"></script>${(g.libs || []).map(l => `\n<script src="${asset(`js/${l}.js`)}"></script>`).join('')}${g.slug === 'word-lantern' ? `\n<script src="${asset('js/words.js')}"></script>` : ''}\n<script src="${asset(`js/${g.slug}.js`)}"></script>`,
    ld: { '@context': 'https://schema.org', '@type': 'VideoGame', name: g.name, description: g.meta, genre: g.type, gamePlatform: 'Web browser', applicationCategory: 'Game', operatingSystem: 'Any', isAccessibleForFree: true, ...(base && { url: `${base}/${g.slug}.html`, image: guides[g.slug] ? `${base}/shots/${g.slug}.jpg` : `${base}/art/${g.slug}.svg` }) } });
}

const sheet = (slug, title, desc, lead, body, o) => page(slug, `${title} | ${N}`, desc, `<section class="titleband"><h1>${title}</h1><p>${lead}</p></section><section class="band"><div class="sheet">${body}</div></section>`, o);
const mail = cfg.email ? `<p><a class="mail" href="mailto:${cfg.email}">${cfg.email}</a></p>` : '<p><span class="mail">Contact address to be added before launch</span></p>';
sheet('about', `About ${N}`, `${N} is a small independent website with fifty-three original browser games, each with its own rules, tips and guide.`, 'A small independent site with fifty-three games, all made for it.', `
<h2>What this site is</h2><p>${N} is a collection of fifty-three browser games. We wrote the games, drew the artwork and made the sounds for this site. The two 3D games draw their pictures with three.js, an open-source library. None of the games are embedded from anywhere else.</p>
<p>The kinds of game are familiar: football, pool, chess, sudoku, solitaire, bowling, racing, platform jumping, tower defense. We chose them because they are easy to start and hard to finish with. Then we gave each one its own setting, from an orchard to a harbor.</p>
<h2>How we make the games</h2><ul><li><b>Fair puzzles.</b> Each sudoku has exactly one solution. Each pouring level is solved by the computer before you see it, and each tile stack and parking lot is built so it can be cleared.</li><li><b>Quick to start.</b> The game is at the top of its page, with no sign-up in front of it.</li><li><b>Comfortable to play.</b> Games work with touch, mouse and keyboard where the game allows it. Colors are backed up with symbols.</li><li><b>Clear explanations.</b> Every page has the full rules, how the scoring works and tips you can use in your next game.</li></ul>
<h2>Where the numbers in our guides come from</h2><p>Every guide includes a real screenshot, and nearly all have tables or test results. We take the numbers from the game itself: either from the rules in its code, or from running that code many times with a simple program at the controls. When a guide says that a level was cleared 88 times out of 100, that test was really run, in December 2026. If we change a game, we measure again.</p>
<h2>How the site pays for itself</h2><p>The games are free, and advertising from Google AdSense is meant to cover the running costs. Ads are kept away from the game controls, and you never have to click one to play.${h5 ? ' Some games also show a full-screen ad between rounds, and a few offer an extra if you choose to watch one.' : ''} The <a href="privacy.html">privacy policy</a> explains what that means for your data.</p>
<h2>Tell us what you think</h2><p>If something is broken or a rule is unclear, please <a href="contact.html">get in touch</a>.</p>`);
sheet('contact', 'Contact us', `How to contact ${N} about a bug, a question about a game, privacy or advertising.`, 'Questions, bug reports and ideas are all welcome.', `
<h2>Email</h2>${mail}
<h2>Reporting a problem</h2><p>A few details help us find the cause much faster:</p><ul><li>The name of the game</li><li>Your device and browser, for example “Chrome on an Android phone”</li><li>What you did just before it went wrong</li><li>A screenshot, if you can take one</li></ul>
<h2>Before you write</h2><details><summary>My scores have disappeared</summary><p>Scores are stored in your browser. They are lost if you clear browsing data, use a private window, or switch to a different browser or device. We have no copy, so we cannot restore them.</p></details><details><summary>A game will not load</summary><p>Reload the page and check that JavaScript is turned on. If it still does not start, try another browser and tell us which one failed.</p></details><details><summary>There is no sound</summary><p>Check the sound button beside the game, then the volume and silent switch on your device. Browsers only allow sound after your first tap or key press.</p></details>
<h2>Privacy requests</h2><p>Use the same address for questions about the <a href="privacy.html">privacy policy</a>, and put “Privacy” in the subject line.</p>`);
sheet('privacy', 'Privacy policy', `What ${N} stores in your browser, how advertising cookies from Google and its partners work, and the choices you have.`, `Last updated ${cfg.updated}`, `
<p>This policy explains what information is used when you visit ${N}. In short: you do not need an account, and we do not ask for your name. Your scores stay in your browser. Advertising partners may use cookies, and you can control that.</p>
<h2>Information stored in your browser</h2><p>The games use your browser’s local storage to remember best scores, levels, unfinished games and settings such as sound. This information stays on your device and is not sent to us. You can delete it at any time by clearing this site’s data in your browser settings.</p>
<h2>Server logs</h2><p>Like most websites, our hosting provider may record basic technical details of each visit, such as IP address, browser type, the page requested and the time. This is used to keep the site running and secure.</p>
<h2>Advertising and cookies</h2><p>This site loads Google AdSense, Google’s advertising service. This is what that means for you:</p><ul><li>Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this website or other websites.</li><li>Google’s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and other sites on the internet.</li><li>You can opt out of personalized advertising in <a href="https://www.google.com/settings/ads">Google Ads Settings</a>.</li><li>You can also opt out of some third-party vendors’ use of cookies for personalized advertising at <a href="https://www.aboutads.info/choices/">aboutads.info</a>.</li></ul><p>Other ad vendors and networks may serve ads here through Google. They may use cookies, web beacons, IP addresses or similar identifiers to deliver and measure ads. You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>.</p>
<h2>Visitors in the EEA, the UK and Switzerland</h2><p>Where the law requires it, you will be asked for consent before advertising cookies are used, and you can change your choice later. Depending on where you live, you may have the right to ask for access to your personal data, or for it to be corrected or deleted.</p>
<h2>Children</h2><p>The site is meant for a general audience. A few games, such as the coloring book and the math game, also suit families, and we suggest that younger children play them together with a parent or guardian. We do not ask anyone for personal information in order to play, and we do not knowingly collect it from children under 13.</p>
<h2>If you email us</h2><p>We use your address and message only to reply and to fix the problem you describe. We do not add you to a mailing list or sell your details.</p>
<h2>Links to other sites</h2><p>Some links and ads lead to other websites. Their own privacy policies apply there.</p>
<h2>Changes and contact</h2><p>If this policy changes, the date at the top of the page will change too. For any privacy question, see the <a href="contact.html">contact page</a>.</p>`);
sheet('terms', 'Terms of use', `The simple terms for playing the free games on ${N}.`, `Last updated ${cfg.updated}`, `
<p>By using ${N} you agree to these terms. If you do not agree, please do not use the site.</p>
<h2>Playing the games</h2><p>You may play every game here free of charge for personal use. You do not need an account.</p>
<h2>What is ours</h2><p>The game code, artwork, names and written guides on this site belong to ${N}, except for the open-source parts listed below. Please do not copy or republish them without permission. You are welcome to link to any page.</p>
<h2>Fair use of the site</h2><p>Do not try to damage or overload the site, get around its security, or generate false clicks on ads.</p>
<h2>No guarantees</h2><p>We work to keep the games running well, but they are provided as they are. We cannot promise that the site will always be available or free of errors, or that saved scores will never be lost. As far as the law allows, we are not responsible for losses that come from using the site.</p>
<h2>Advertising and links</h2><p>Ads and outside links lead to websites we do not control. Any deal you make there is between you and them.</p>
<h2>Open-source credits</h2><p>The site uses the Bagel Fat One and Figtree typefaces under the SIL Open Font License, an English word list from the word-list project by Sindre Sorhus under the MIT License, and the three.js library for the two 3D games, also under the MIT License. Copies of these licenses are included with the site: <a href="fonts/OFL-bagel-fat-one.txt">Bagel Fat One</a>, <a href="fonts/OFL-figtree.txt">Figtree</a>, <a href="fonts/MIT-word-list.txt">word-list</a>, <a href="fonts/MIT-three.txt">three.js</a>.</p>
<h2>Changes</h2><p>We may update these terms as the site grows. The date at the top shows the latest version. Questions are welcome through the <a href="contact.html">contact page</a>.</p>`);
page('404', `Page not found | ${N}`, 'This page could not be found.', `<section class="titleband"><h1>This path leads nowhere</h1><p>The page may have moved. These games are still here:</p></section><section class="band"><div class="wrap"><ul class="posters" style="margin-top:0">${games.slice(1, 5).map(poster).join('')}</ul></div></section>`, { noindex: true });

if (!preview) {
  fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /source/\n${base ? `Sitemap: ${base}/sitemap.xml\n` : ''}`);
  if (base) fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...games.map(g => g.slug + '.html'), ...pages.map(p => p[0] + '.html')].map(p => `<url><loc>${base}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
  if (cfg.adsenseClient) fs.writeFileSync(path.join(out, 'ads.txt'), `google.com, ${cfg.adsenseClient.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
}
console.log('Built', out);
