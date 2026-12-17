// Every HTML page of the Duzo site and demo. Plain server-rendered HTML, no build step.
// Design direction (approved 16 Dec 2026): banana-leaf green, turmeric accent used rarely,
// leaf-tint background, steel grey lines, Bricolage Grotesque and IBM Plex Sans,
// and the kitchen order ticket (KOT) as the one memorable element.
import { summary } from './registry.js';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const OPERATOR = {
  short: 'Omprakash Jha, built under SmartBozo Labs',
  legal: 'Omprakash Jha, trading as SmartBozo Labs (a sole proprietorship)',
  place: 'Kandivali East, Mumbai 400101, Maharashtra, India',
  email: 'opjha.builds@gmail.com',
  repo: 'https://github.com/opjhabuilds/duzo',
};
const UPDATED = '18 December 2026';

const css = `
@font-face{font-family:"Bricolage Grotesque";font-weight:600;font-display:swap;src:url(/fonts/bricolage-grotesque-latin-600-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Bricolage Grotesque";font-weight:600;font-display:swap;src:url(/fonts/bricolage-grotesque-latin-ext-600-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"Bricolage Grotesque";font-weight:700;font-display:swap;src:url(/fonts/bricolage-grotesque-latin-700-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Bricolage Grotesque";font-weight:700;font-display:swap;src:url(/fonts/bricolage-grotesque-latin-ext-700-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"IBM Plex Sans";font-weight:400;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-400-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"IBM Plex Sans";font-weight:400;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-ext-400-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:"IBM Plex Sans";font-weight:600;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-600-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"IBM Plex Sans";font-weight:600;font-display:swap;src:url(/fonts/ibm-plex-sans-latin-ext-600-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF}
:root{--leaf:#1F5E3B;--leaf-dark:#164A2E;--turmeric:#E0A21B;--ink:#1C2321;--tint:#EEF3EC;--steel:#8A9499;--line:#C9D2CB;--muted:#46524D;--paper:#FBFAF4;--paper-line:#D9D5C6;--veg:#0B7A3B;--nonveg:#8B2F1C;--egg:#A86E00;color-scheme:light}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--tint);color:var(--ink);font:400 17px/1.6 "IBM Plex Sans",system-ui,sans-serif}
a{color:var(--leaf);text-underline-offset:3px}
a:hover{color:var(--leaf-dark)}
:focus-visible{outline:3px solid var(--turmeric);outline-offset:2px}
h1,h2,h3{font-family:"Bricolage Grotesque","IBM Plex Sans",system-ui,sans-serif;line-height:1.15;margin:0 0 .5em;letter-spacing:-.01em}
h1{font-size:clamp(34px,5.2vw,56px);font-weight:700}
h2{font-size:clamp(26px,3.4vw,36px);font-weight:700}
h3{font-size:20px;font-weight:600}
p{margin:0 0 1em}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
header.top{border-bottom:1px solid var(--line)}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:68px;flex-wrap:wrap}
.mark{font-family:"Bricolage Grotesque",sans-serif;font-weight:700;font-size:28px;color:var(--ink);text-decoration:none;display:inline-flex;align-items:baseline;gap:3px}
.mark i{display:inline-block;width:9px;height:9px;background:var(--turmeric)}
nav.main{display:flex;gap:22px;flex-wrap:wrap}
nav.main a{color:var(--ink);text-decoration:none;font-weight:600;font-size:15px}
nav.main a:hover{color:var(--leaf);text-decoration:underline}
section{padding:64px 0;border-bottom:1px solid var(--line)}
section:last-of-type{border-bottom:none}
.hero{padding:56px 0 64px}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:48px;align-items:center}
.lead{font-size:20px;color:var(--muted);max-width:40em}
.status{display:inline-block;border:1px solid var(--leaf);color:var(--leaf);padding:4px 10px;border-radius:3px;font-weight:600;font-size:14px;margin-bottom:18px}
.btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}
.btn{display:inline-block;padding:12px 20px;border-radius:3px;font-weight:600;text-decoration:none;border:2px solid var(--leaf);transition:background-color .15s,color .15s}
.btn.solid{background:var(--leaf);color:#fff}
.btn.solid:hover{background:var(--leaf-dark);border-color:var(--leaf-dark);color:#fff}
.btn.line{color:var(--leaf);background:transparent}
.btn.line:hover{background:#fff}
.kot{position:relative;background:var(--paper);border:1px solid var(--paper-line);border-bottom:none;padding:22px 22px 26px;font:400 15px/1.55 ui-monospace,"SF Mono",Menlo,Consolas,monospace;color:#262A27;margin-bottom:12px}
.kot:after{content:"";position:absolute;left:-1px;right:-1px;bottom:-11px;height:12px;background:linear-gradient(135deg,var(--paper) 50%,transparent 50%) 0 0/16px 12px repeat-x,linear-gradient(225deg,var(--paper) 50%,transparent 50%) 0 0/16px 12px repeat-x}
.kot .row{display:flex;justify-content:space-between;align-items:baseline;gap:16px}
.kot .row>span:last-child{white-space:nowrap;text-align:right}
.kot hr{border:none;border-top:1px dashed #A9A694;margin:10px 0}
.kot .big{font-weight:700;font-size:17px}
.kot .stamp{display:inline-block;border:2px solid var(--leaf);color:var(--leaf);padding:1px 8px;font-weight:700;transform:rotate(-4deg);margin-top:6px}
.kot-cap{font-size:14px;color:var(--muted);margin-top:22px}
.steps{list-style:none;padding:0;margin:28px 0 0;counter-reset:s;display:grid;gap:28px;max-width:760px}
.steps li{counter-increment:s;display:grid;grid-template-columns:44px minmax(0,1fr);gap:16px}
.steps li:before{content:counter(s);font-family:"Bricolage Grotesque",sans-serif;font-weight:700;font-size:22px;width:44px;height:44px;border:2px solid var(--leaf);color:var(--leaf);display:flex;align-items:center;justify-content:center;border-radius:3px}
.steps h3{margin:6px 0 4px}
.howvid{margin:24px 0 0;max-width:760px}.howvid video{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:3px;background:var(--tint)}.howvid figcaption{font-size:14px;color:var(--muted);margin-top:8px}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px}
ul.plain{padding-left:20px;margin:0 0 1em}
ul.plain li{margin-bottom:8px}
figure{margin:0}
figure img{display:block;width:100%;height:auto;border:1px solid var(--line);background:#fff}
figcaption{font-size:14px;color:var(--muted);margin-top:8px}
.shots{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:28px;margin-top:28px;align-items:start}
.facts{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px;margin-top:20px}
.facts h3{font-size:18px}
code,.code{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:.92em;background:#fff;border:1px solid var(--line);padding:1px 6px;border-radius:3px;word-break:break-all}
.pre{display:block;padding:12px 14px;margin:8px 0 16px;overflow-x:auto}
form.join{background:#fff;border:1px solid var(--line);padding:28px;border-radius:4px;max-width:680px;margin-top:24px}
.field{margin-bottom:18px}
.field label{display:block;font-weight:600;margin-bottom:6px}
.field small{display:block;color:var(--muted);font-size:14px}
input[type=text],input[type=email],input[type=password],select,textarea{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--steel);border-radius:3px;background:#fff;color:var(--ink)}
textarea{min-height:96px;resize:vertical}
.check{display:flex;gap:10px;align-items:flex-start}
.check input{margin-top:6px;width:18px;height:18px}
button,.button{font:inherit;font-weight:600;padding:11px 20px;border-radius:3px;border:2px solid var(--leaf);background:var(--leaf);color:#fff;cursor:pointer;transition:background-color .15s}
button:hover{background:var(--leaf-dark)}
button.small{padding:5px 10px;margin:6px 6px 0 0;font-size:14px;background:#fff;color:var(--leaf);border-width:1px}
button.small:hover{background:var(--tint)}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.note{border:1px solid var(--turmeric);background:#FFF8E6;padding:14px 16px;border-radius:3px;margin:0 0 28px;color:#4A3A0A}
.error{border:1px solid #B3261E;background:#FCEBEB;color:#6E1A14;padding:12px 14px;border-radius:3px;margin-bottom:18px}
.ok{border:1px solid var(--leaf);background:#E3EFE6;color:#123D25;padding:16px;border-radius:3px}
.tickets{display:flex;flex-wrap:wrap;gap:28px 24px;margin-top:28px;align-items:flex-start}
.tickets .kot{flex:1 1 240px;max-width:300px}
.tickets .kot h3{font-family:"Bricolage Grotesque",sans-serif;font-size:21px;margin:2px 0 2px}
.tag{display:inline-block;font:600 12px/1.6 "IBM Plex Sans",sans-serif;border:1px solid var(--steel);color:var(--muted);padding:0 6px;border-radius:2px;vertical-align:middle}
.tag.open{border-color:var(--leaf);color:var(--leaf)}
.mark-d{display:inline-block;width:14px;height:14px;border:2px solid currentColor;position:relative;vertical-align:-2px;margin-right:6px}
.mark-d:after{content:"";position:absolute;left:2px;top:2px;width:6px;height:6px;border-radius:50%;background:currentColor}
.mark-d.nonveg:after{border-radius:0;width:0;height:0;left:1px;top:1px;background:none;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:7px solid currentColor}
.veg{color:var(--veg)} .nonveg{color:var(--nonveg)} .egg{color:var(--egg)}
table.menu,table.list{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line)}
table.menu td,table.menu th,table.list td,table.list th{padding:12px 14px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
table.menu th,table.list th{font-size:14px;color:var(--muted);font-weight:600;background:#F7F9F6}
.price{white-space:nowrap;font-variant-numeric:tabular-nums}
tr.off td{color:#7A847F}
.pill{display:inline-block;padding:2px 9px;border-radius:3px;font-size:13px;font-weight:600}
.st-awaiting_payment{background:#FAEEDA;color:#633806}.st-paid{background:#E1F5EE;color:#085041}.st-ready{background:#E6F1FB;color:#0C447C}.st-collected{background:#EFEFEF;color:#444}.st-cancelled{background:#FCEBEB;color:#791F1F}
.scroll{overflow-x:auto}
.legal{max-width:760px}
.legal h2{font-size:24px;margin-top:36px}
footer{border-top:1px solid var(--line);padding:36px 0 48px;font-size:15px;color:var(--muted)}
footer .wrap{display:flex;justify-content:space-between;gap:24px;flex-wrap:wrap}
footer a{color:var(--ink)}
footer nav{display:flex;gap:18px;flex-wrap:wrap}
@media (max-width:860px){.hero .wrap,.two,.shots,.facts{grid-template-columns:minmax(0,1fr)}.hero .wrap{gap:36px}section{padding:48px 0}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

function layout({ title, description = '', body, base = '', path = '/', robots = '' }) {
  const canonical = base ? `<link rel="canonical" href="${esc(base + path)}">` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${esc(robots)}">` : ''}${canonical}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/bricolage-grotesque-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style></head><body>
<header class="top"><div class="wrap"><a class="mark" href="/" aria-label="Duzo home">Duzo<i aria-hidden="true"></i></a>
<nav class="main" aria-label="Main"><a href="/demo">Live demo</a><a href="/#builders">For builders</a><a href="/#join">Join</a><a href="${OPERATOR.repo}">GitHub</a></nav></div></header>
<main>${body}</main>
<footer><div class="wrap"><div>Duzo is an open project by ${esc(OPERATOR.short)}.<br>${esc(OPERATOR.place)} · <a href="mailto:${OPERATOR.email}">${OPERATOR.email}</a><br>Code and spec under the MIT licence.</div>
<nav aria-label="Footer"><a href="/terms">Terms</a><a href="/privacy">Privacy</a><a href="${OPERATOR.repo}">GitHub</a><a href="/registry.json">Registry</a></nav></div></footer>
</body></html>`;
}

const diet = (d) => {
  const cls = d === 'veg' ? 'veg' : d === 'egg' ? 'egg' : 'nonveg';
  const label = d === 'veg' ? 'Veg' : d === 'egg' ? 'Egg' : 'Non-veg';
  return `<span class="${cls}"><span class="mark-d ${cls}" aria-hidden="true"></span>${label}</span>`;
};
const money = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

// ---------------- Home ----------------
export function homePage({ base, joined = false, joinError = '', form = {} }) {
  const mcp = `${base}/mcp`;
  const val = (k) => esc(form[k] || '');
  const kinds = ['Independent restaurant', 'Cloud kitchen', 'Cafe or bakery', 'Chain or brand', 'Other'];
  const joinBlock = joined
    ? `<div class="ok" role="status"><strong>Thank you. Your details reached me.</strong><br>I will get in touch personally, usually within two working days.</div>`
    : `${joinError ? `<div class="error" role="alert">${esc(joinError)}</div>` : ''}
<form class="join" method="post" action="/join#join" novalidate>
<div class="field"><label for="restaurant_name">Restaurant or brand name</label><input id="restaurant_name" name="restaurant_name" type="text" maxlength="80" required value="${val('restaurant_name')}"></div>
<div class="field"><label for="contact_name">Your name</label><input id="contact_name" name="contact_name" type="text" maxlength="60" required autocomplete="name" value="${val('contact_name')}"></div>
<div class="field"><label for="contact">Phone or email</label><input id="contact" name="contact" type="text" maxlength="80" required autocomplete="email" value="${val('contact')}"><small>Only used to reach you about the co-design group.</small></div>
<div class="field"><label for="area">Area</label><input id="area" name="area" type="text" maxlength="60" placeholder="Kandivali East" value="${val('area')}"></div>
<div class="field"><label for="kind">Type of business</label><select id="kind" name="kind">${kinds.map((k) => `<option${form.kind === k ? ' selected' : ''}>${k}</option>`).join('')}</select></div>
<div class="field"><label for="message">Anything you want me to know (optional)</label><textarea id="message" name="message" maxlength="500">${val('message')}</textarea></div>
<div class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" type="text" tabindex="-1" autocomplete="off"></div>
<div class="field check"><input id="consent" name="consent" type="checkbox" value="yes" required><label for="consent" style="font-weight:400">Duzo may contact me about the co-design group. I have read the <a href="/privacy">privacy policy</a>.</label></div>
<button type="submit">Send</button>
</form>`;

  const body = `
<section class="hero"><div class="wrap">
<div>
<span class="status">Coming soon for restaurants in Mumbai</span>
<h1>Let AI assistants order from your restaurant directly.</h1>
<p class="lead">Duzo is an open menu standard for restaurants. Publish your menu once, with prices, what is available today and your own UPI ID. Any AI assistant can then read it, confirm the order with your customer and send it to your kitchen. The money goes straight to your UPI, with no commission.</p>
<div class="btns"><a class="btn solid" href="/demo">See the live demo</a><a class="btn line" href="#join">Join as a co-design restaurant</a></div>
</div>
<div>
<div class="kot" aria-label="Kitchen order ticket for a real test order">
<div class="row big"><span>KOT DZ-0001</span><span>Pickup</span></div>
<div>16 Dec 2026 · Sample Kitchen</div>
<div>Ordered by: Claude, an AI assistant</div>
<hr>
<div class="row"><span>2 x Veg Thali</span><span>360.00</span></div>
<div class="row"><span>1 x Butter Naan</span><span>40.00</span></div>
<hr>
<div class="row big"><span>Total</span><span>₹400.00</span></div>
<div class="row"><span>Paid to</span><span>restaurant's UPI</span></div>
<div class="row"><span>Commission</span><span>₹0</span></div>
<span class="stamp">PAID</span>
</div>
<p class="kot-cap">A real test order on the live demo. Claude found the menu, asked for confirmation and placed it. The restaurant is a made-up sample.</p>
</div>
</div></section>

<section><div class="wrap">
<h2>How an order reaches you</h2>
<figure class="howvid"><video id="howvid" muted loop playsinline preload="metadata" poster="/video/how-it-works-poster.jpg" width="1280" height="720" aria-label="Animation: a restaurant publishes its menu, an AI assistant finds it in the open Duzo registry, and the order lands on the restaurant's order screen, paid by UPI with zero commission. Sample restaurant."><source src="/video/how-it-works.mp4" type="video/mp4"></video><figcaption>How an order reaches you, in 23 seconds. Sample restaurant with made-up details.</figcaption></figure>
<script>(function(){var v=document.getElementById('howvid');if(!v)return;var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm){v.controls=true;return;}if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){});}else{v.pause();}});},{threshold:0.3}).observe(v);}else{v.play();}})();</script>
<ol class="steps">
<li><div><h3>You publish your menu</h3><p>One file with your dishes, prices, veg or non-veg, what is available right now and your UPI ID. You can change it any time, for example when a dish sells out.</p></div></li>
<li><div><h3>An AI assistant finds you</h3><p>A customer asks an AI assistant for food nearby: Claude, ChatGPT, Gemini, Grok, Meta's Muse, Instinct or another. The assistant searches the open Duzo registry, reads your menu and checks what is available.</p></div></li>
<li><div><h3>The order lands with you</h3><p>The customer confirms and pays your UPI ID directly. The order lands in your billing software (POS connection planned) or, for smaller restaurants, on a simple Duzo order page I set up for you, where you mark it paid, ready and collected.</p></div></li>
</ol>
</div></section>

<section><div class="wrap two">
<div><h2>What stays yours</h2>
<ul class="plain">
<li>Your menu and your prices, in a file you control.</li>
<li>Your customers and their orders.</li>
<li>Every rupee of the order: payment goes to your own UPI ID.</li>
<li>The freedom to leave. The standard is open source under the MIT licence, so nobody can lock you in, including me.</li>
</ul></div>
<div><h2>What it will cost</h2>
<p>The standard and the software are free and open source.</p>
<p>When Duzo opens to restaurants, through SmartBozo Labs, my one-person business, I will offer paid help for those who want it: setting up your menu, hosting it, and a phone line that takes voice orders in Hindi and Hinglish. Prices are not set yet. The restaurants in the co-design group will help decide them.</p>
<p>Duzo can sit next to the delivery apps you already use. Agent orders through Duzo come to you directly.</p>
<p>Planned, not built yet: Duzo orders arriving inside the billing software you already use, and booking a rider at a fixed fee when you need delivery.</p></div>
</div></section>

<section><div class="wrap">
<h2>See it work</h2>
<p class="lead">Screenshots of the live demo, taken on 16 December 2026.</p>
<div class="shots">
<figure><img src="/img/real-chat.jpg" width="1180" height="530" alt="A Claude chat confirming order DZ-0001: 2 Veg Thali and 1 Butter Naan, total 400 rupees, pickup, with a UPI payment link" loading="lazy"><figcaption>Claude read the sample menu, asked for confirmation and placed order DZ-0001.</figcaption></figure>
<figure><img src="/img/order-list-paid.png" width="1601" height="547" alt="The restaurant order list showing DZ-0001 marked paid" loading="lazy"><figcaption>The restaurant's order screen after the order was marked paid.</figcaption></figure>
</div>
</div></section>

<section><div class="wrap">
<h2>Where Duzo is today</h2>
<div class="facts">
<div><h3>Working now</h3><ul class="plain">
<li>Menu standard v0.1, written down and checked by tests</li>
<li>A live server that AI assistants connect to</li>
<li>Four made-up sample restaurants and an open registry</li>
<li>Orders saved, with an order screen for each restaurant</li>
<li>The first cafe in Mumbai joined the co-design group on 16 December</li>
</ul></div>
<div><h3>Not yet</h3><ul class="plain">
<li>No real restaurant takes orders through Duzo yet. Conversations with restaurants started in December 2026.</li>
<li>Payment is confirmed by the restaurant by hand.</li>
<li>Pickup only, no delivery.</li>
<li>No billing software connection or voice line yet.</li>
<li>Today a customer adds the Duzo connector link to their assistant. Tested in Claude; ChatGPT, Gemini, Grok, Muse and Instinct also accept connector links but are not tested yet. One-tap listings in their app directories, and a web order page that needs no connector, are planned.</li>
</ul></div>
</div>
</div></section>

<section id="join"><div class="wrap">
<h2>Help shape Duzo</h2>
<p class="lead">I am looking for ten Mumbai restaurants to design the standard with me: one short call a month, and a say in what goes into the menu file. No cost and no contract.</p>
${joinBlock}
</div></section>

<section id="builders"><div class="wrap">
<h2>For builders and AI agents</h2>
<p>Everything is open. Connect any assistant that supports remote MCP servers to:</p>
<code class="code pre">${esc(mcp)}</code>
<p>Tools: <code>find_restaurants</code>, <code>get_menu</code>, <code>check_availability</code>, <code>place_order</code>. No sign-in needed.</p>
<ul class="plain">
<li>Registry of every restaurant: <a href="/registry.json">/registry.json</a></li>
<li>Discovery file for agents: <a href="/.well-known/duzo.json">/.well-known/duzo.json</a> and <a href="/llms.txt">/llms.txt</a></li>
<li>Spec, schema, server and tests: <a href="${OPERATOR.repo}">github.com/opjhabuilds/duzo</a></li>
</ul>
<p>Duzo is built in the open by Omprakash Jha. Restaurant owners and builders are welcome to open issues and pull requests.</p>
</div></section>`;
  return layout({
    title: 'Duzo: let AI assistants order from your restaurant directly',
    description: 'An open menu standard so AI assistants can order from restaurants directly, with payment to the restaurant UPI and no commission. Coming soon in Mumbai.',
    body,
    base,
    path: '/',
  });
}

// ---------------- Demo ----------------
export function demoPage({ base, menus }) {
  const tickets = menus
    .map((m) => {
      const s = summary(m, base);
      const open = s.open_now === true ? '<span class="tag open">Open now</span>' : s.open_now === false ? '<span class="tag">Closed now</span>' : '';
      return `<div class="kot">
<div class="row"><span>${esc(s.area || s.city)}</span><span class="tag">Sample</span></div>
<div>Mumbai ${esc(s.pincode)}</div>
<h3>${esc(s.name)}</h3>
<div>${esc(s.cuisine.join(', '))}</div>
<hr>
<div class="row"><span>Hours</span><span>${esc((s.hours || '').split(' ')[0])}</span></div>
<div class="row"><span>Menu</span><span>${s.veg_only ? 'Veg only' : 'Veg and non-veg'}</span></div>
<div class="row"><span>Available</span><span>${s.dishes_available} of ${s.dishes} dishes</span></div>
<div class="row"><span>Commission</span><span>₹0</span></div>
<hr>
<div class="row"><span>${open}</span><span><a href="/r/${esc(s.id)}">View menu</a></span></div>
</div>`;
    })
    .join('');
  const body = `
<section><div class="wrap">
<div class="note"><strong>This is a demo.</strong> All four restaurants below are made up. No food is made and no money moves: their UPI IDs are fake. Please use a made-up name if you place a test order.</div>
<h1>Four sample restaurants, one open registry</h1>
<p class="lead">Each restaurant publishes its own menu file. An AI assistant can search all of them, read a menu and place a pickup order.</p>
<div class="tickets">${tickets}</div>
</div></section>

<section><div class="wrap two">
<div>
<h2>Try it in Claude</h2>
<ol class="steps" style="margin-top:12px">
<li><div><h3>Add the connector</h3><p>In Claude, add a custom connector with this address. No sign-in is needed.</p><code class="code pre">${esc(base)}/mcp</code></div></li>
<li><div><h3>Ask for food</h3><p>Start a new chat, switch Duzo on and try one of the requests on the right.</p></div></li>
<li><div><h3>Confirm the order</h3><p>Claude shows the total and asks you to confirm. You get an order number and a UPI link. Do not pay: the IDs are fake.</p></div></li>
</ol>
</div>
<div>
<h2>Things to ask</h2>
<ul class="plain">
<li>"Find a veg place open now in Kandivali and show me the menu."</li>
<li>"Which Duzo restaurant has biryani? Order one chicken dum biryani for pickup, name Test."</li>
<li>"Is the gulab jamun at Sample Kitchen available?"</li>
<li>"Order two veg puffs and a brownie from the bakery for pickup, name Test."</li>
</ul>
<h3 style="margin-top:28px">The restaurant side</h3>
<p>Each restaurant has an order screen where it marks orders paid, ready and collected. The screens are locked with a password. They are for restaurant staff only. The <a href="https://youtu.be/OC25Mudnusc">demo video</a> shows an order arriving.</p>
<p><a href="/orders">Open the order screens</a></p>
</div>
</div></section>

<section><div class="wrap">
<h2>For agents and builders</h2>
<ul class="plain">
<li>Registry: <a href="/registry.json">/registry.json</a></li>
<li>Discovery: <a href="/.well-known/duzo.json">/.well-known/duzo.json</a> and <a href="/llms.txt">/llms.txt</a></li>
<li>Menu files: ${menus.map((m) => `<a href="/r/${esc(m.restaurant.id)}/menu.json">${esc(m.restaurant.id)}</a>`).join(', ')}</li>
<li>Source code and spec: <a href="${OPERATOR.repo}">github.com/opjhabuilds/duzo</a></li>
</ul>
</div></section>`;
  return layout({ title: 'Duzo live demo: four sample restaurants', description: 'A working demo of Duzo: four made-up restaurants, an open registry and an MCP server AI assistants can order through.', body, base, path: '/demo' });
}

// ---------------- One restaurant ----------------
export function restaurantPage({ base, menu }) {
  const r = menu.restaurant;
  const s = summary(menu, base);
  const rows = menu.items
    .map(
      (i) => `<tr class="${i.available ? '' : 'off'}"><td><strong>${esc(i.name)}</strong><br><small>${esc(i.description || '')}</small></td>
<td>${diet(i.diet)}</td><td class="price">${money(i.price)}</td><td>${i.available ? 'Available' : 'Sold out'}</td></tr>`
    )
    .join('');
  const body = `
<section><div class="wrap">
${r.sample ? `<div class="note"><strong>Sample restaurant.</strong> ${esc(r.note || 'Made up for the demo.')} The UPI ID below is fake.</div>` : ''}
<p><a href="/demo">All demo restaurants</a></p>
<h1>${esc(r.name)}</h1>
<p class="lead">${esc(r.area || '')}${r.area ? ', ' : ''}${esc(r.city)} ${esc(r.pincode)} · ${esc((r.cuisine || []).join(', '))} · ${esc(r.hours || '')}${s.open_now === true ? ' · <strong>Open now</strong>' : s.open_now === false ? ' · Closed now' : ''}</p>
<div class="scroll"><table class="menu"><thead><tr><th>Dish</th><th>Type</th><th>Price</th><th>Now</th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="two" style="margin-top:36px">
<div><h3>Terms</h3><p>${esc(menu.terms.statement)}</p><p>Pays to UPI ID <code>${esc(menu.payment.upi_id)}</code>. Pickup only.</p></div>
<div><h3>Order through an AI assistant</h3><p>Connect your assistant to <code>${esc(base)}/mcp</code> and ask for <strong>${esc(r.name)}</strong>. <a href="/demo">How to connect</a>.</p>
<p>Machine-readable menu: <a href="/r/${esc(r.id)}/menu.json">/r/${esc(r.id)}/menu.json</a><br>Restaurant order screen: <a href="/r/${esc(r.id)}/orders">locked with a password</a></p></div>
</div>
</div></section>`;
  return layout({ title: `${r.name} on Duzo${r.sample ? ' (sample)' : ''}`, description: `Menu of ${r.name}${r.sample ? ', a made-up sample restaurant on the Duzo demo' : ''}.`, body, base, path: `/r/${r.id}` });
}

// ---------------- Restaurant side ----------------
export function loginPage({ next = '/orders', error = '', locked = false }) {
  const body = `<section><div class="wrap" style="max-width:520px">
<h1>Restaurant sign-in</h1>
${locked ? '<div class="error" role="alert">The order screens are switched off until a password is set on the server.</div>' : ''}
${error ? `<div class="error" role="alert">${esc(error)}</div>` : ''}
<p>Order screens are only for the restaurant. Enter the password to continue.</p>
<form method="post" action="/login" class="join" style="margin-top:12px">
<input type="hidden" name="next" value="${esc(next)}">
<div class="field"><label for="password">Password</label><input id="password" name="password" type="password" required autocomplete="current-password"></div>
<button type="submit">Sign in</button>
</form></div></section>`;
  return layout({ title: 'Restaurant sign-in · Duzo', body, robots: 'noindex' });
}

export function ordersPage({ orders, menus, restaurantId = null }) {
  const names = Object.fromEntries(menus.map((m) => [m.restaurant.id, m.restaurant.name]));
  const filter = [`<a href="/orders">${restaurantId ? 'All' : '<strong>All</strong>'}</a>`]
    .concat(menus.map((m) => (m.restaurant.id === restaurantId ? `<strong>${esc(m.restaurant.name)}</strong>` : `<a href="/r/${esc(m.restaurant.id)}/orders">${esc(m.restaurant.name)}</a>`)))
    .join(' · ');
  const rows = orders.length
    ? orders
        .map((o) => {
          const items = o.lines.map((l) => `${l.quantity} x ${esc(l.name)}`).join('<br>');
          const btn = (s, label) => `<button class="small" type="button" data-n="${esc(o.order_number)}" data-s="${s}">${label}</button>`;
          return `<tr><td><strong>${esc(o.order_number)}</strong><br><small>${new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></td>
<td>${esc(names[o.restaurant_id] || o.restaurant_id || '')}</td><td>${items}</td><td class="price">${money(o.total)}<br><small>${esc(o.fulfilment)}</small></td><td>${esc(o.customer_name)}</td>
<td><span class="pill st-${esc(o.status)}">${esc(String(o.status).replaceAll('_', ' '))}</span><br>${btn('paid', 'Mark paid')}${btn('ready', 'Ready')}${btn('collected', 'Collected')}</td></tr>`;
        })
        .join('')
    : '<tr><td colspan="6">No orders yet. Place one through an AI assistant connected to Duzo.</td></tr>';
  const body = `<section><div class="wrap">
<h1>${restaurantId ? esc(names[restaurantId] || restaurantId) : 'All order screens'}</h1>
<p>${filter}</p>
<p style="color:var(--muted)">Updates every 10 seconds. Check your UPI app, then press Mark paid.</p>
<div class="scroll"><table class="list"><thead><tr><th>Order</th><th>Restaurant</th><th>Items</th><th>Total</th><th>Name</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div>
<form method="post" action="/logout" style="margin-top:24px"><button class="small" type="submit">Sign out</button></form>
</div></section>
<script>
document.addEventListener('click',function(e){var b=e.target.closest('button[data-n]');if(!b)return;b.disabled=true;
fetch('/api/orders/'+encodeURIComponent(b.dataset.n)+'/status',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({status:b.dataset.s})}).then(function(){location.reload()})});
setTimeout(function(){location.reload()},10000);
</script>`;
  return layout({ title: 'Order screen · Duzo', body, robots: 'noindex' });
}

export function signupsPage({ signups }) {
  const rows = signups.length
    ? signups
        .map(
          (s) => `<tr><td>${new Date(s.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td>
<td><strong>${esc(s.restaurant_name)}</strong><br><small>${esc(s.kind || '')}</small></td><td>${esc(s.contact_name)}<br><small>${esc(s.contact)}</small></td><td>${esc(s.area || '')}</td><td>${esc(s.message || '')}</td></tr>`
        )
        .join('')
    : '<tr><td colspan="5">No sign-ups yet.</td></tr>';
  const body = `<section><div class="wrap"><h1>Co-design sign-ups</h1>
<div class="scroll"><table class="list"><thead><tr><th>When</th><th>Restaurant</th><th>Contact</th><th>Area</th><th>Message</th></tr></thead><tbody>${rows}</tbody></table></div>
<p style="margin-top:20px"><a href="/orders">Order screens</a></p></div></section>`;
  return layout({ title: 'Sign-ups · Duzo', body, robots: 'noindex' });
}

export function notFoundPage() {
  return layout({ title: 'Page not found · Duzo', robots: 'noindex', body: `<section><div class="wrap"><h1>Page not found</h1><p>Try the <a href="/">home page</a> or the <a href="/demo">live demo</a>.</p></div></section>` });
}

// ---------------- Legal ----------------
export function termsPage({ base }) {
  const body = `<section><div class="wrap legal">
<h1>Terms of use</h1>
<p>Last updated: ${UPDATED}</p>
<p>In these terms, I, me and we mean Omprakash Jha, trading as SmartBozo Labs, a one-person sole proprietorship.</p>
<p>These terms cover the Duzo website and demo server at ${esc(base || 'duzo.now')}. Duzo is operated by ${esc(OPERATOR.legal)}, ${esc(OPERATOR.place)}. Contact: <a href="mailto:${OPERATOR.email}">${OPERATOR.email}</a>.</p>
<h2>What this site is</h2>
<p>Duzo is an open project in an early stage. The site explains the project, collects interest from restaurants and runs a public demo. The demo restaurants are made up. No food is sold through this site, and no money is collected by Duzo or SmartBozo Labs.</p>
<h2>Using the demo</h2>
<ul class="plain">
<li>You may connect AI assistants and test tools to the demo server and place test orders.</li>
<li>Use made-up names in test orders. Do not enter personal or sensitive information.</li>
<li>Do not pay the UPI links shown for sample restaurants. The UPI IDs are fake.</li>
<li>Do not try to overload, break into or misuse the service. The server limits how many orders one visitor can place, and we may block traffic that harms it.</li>
<li>Demo orders may be deleted at any time.</li>
</ul>
<h2>Restaurant order screens</h2>
<p>The order screens are protected by a password and are meant only for the people it was shared with. Do not share it further.</p>
<h2>Open source</h2>
<p>The Duzo spec, server code and documentation are published under the MIT licence at <a href="${OPERATOR.repo}">github.com/opjhabuilds/duzo</a>. That licence, not these terms, governs your use of the code. The Duzo name is held by Omprakash Jha (SmartBozo Labs, his one-person sole proprietorship).</p>
<h2>No warranty</h2>
<p>The site and demo are provided as they are, without any warranty. They may change, stop working or be taken down at any time. To the extent the law allows, we are not liable for any loss that comes from using them.</p>
<h2>Changes</h2>
<p>We may update these terms. The date at the top shows the latest version.</p>
<h2>Law</h2>
<p>These terms are governed by the laws of India. Courts in Mumbai have jurisdiction.</p>
</div></section>`;
  return layout({ title: 'Terms · Duzo', description: 'Terms of use for the Duzo website and demo.', body, base, path: '/terms' });
}

export function privacyPage({ base }) {
  const body = `<section><div class="wrap legal">
<h1>Privacy policy</h1>
<p>Last updated: ${UPDATED}</p>
<p>In this policy, I, me and we mean Omprakash Jha, trading as SmartBozo Labs, a one-person sole proprietorship.</p>
<p>This policy explains what the Duzo website and demo server at ${esc(base || 'duzo.now')} collect, and why. Duzo is operated by ${esc(OPERATOR.legal)}, ${esc(OPERATOR.place)}. Contact: <a href="mailto:${OPERATOR.email}">${OPERATOR.email}</a>. Our full postal address is available on request by email.</p>
<h2>What we collect</h2>
<ul class="plain">
<li><strong>The co-design form.</strong> Restaurant name, your name, phone number or email, area, type of business and your message. We use these only to contact you about the Duzo co-design group.</li>
<li><strong>Demo orders.</strong> The name typed into a test order, the items and the time. These are shown on the password-protected order screens.</li>
<li><strong>A one-way fingerprint of your network address.</strong> We store a short scrambled code made from your IP address, never the address itself, to limit how many orders and form submissions one visitor can send.</li>
<li><strong>One cookie, only for the restaurant side.</strong> If you sign in to the order screens, we set a cookie that keeps you signed in for 12 hours. Visitors who do not sign in get no cookies.</li>
</ul>
<p>We do not use analytics, advertising or tracking tools, and we do not sell or share your information for marketing.</p>
<h2>Who processes it</h2>
<ul class="plain">
<li>Vercel hosts the website and server. It keeps standard server logs, such as IP addresses and request times.</li>
<li>Neon stores the database, in its Singapore region.</li>
</ul>
<h2>How long we keep it</h2>
<p>Co-design form entries are kept until you ask us to delete them, or until the project ends. Demo orders may be deleted at any time.</p>
<h2>Your choices</h2>
<p>Email <a href="mailto:${OPERATOR.email}">${OPERATOR.email}</a> to see, correct or delete what you sent us, or to withdraw your consent to be contacted. We will respond under applicable Indian law, including the Digital Personal Data Protection Act, 2023.</p>
<h2>Changes</h2>
<p>We will update this page if what we collect changes. The date at the top shows the latest version.</p>
</div></section>`;
  return layout({ title: 'Privacy · Duzo', description: 'What the Duzo website and demo collect, and why.', body, base, path: '/privacy' });
}

// ---------------- Agent discovery ----------------
export function llmsTxt(base) {
  return `# Duzo

> Duzo is an open menu and ordering standard. Restaurants publish one menu file with prices, availability and their own UPI ID; AI assistants can find restaurants, read menus and place pickup orders directly, with payment going straight to the restaurant and no commission.

All restaurants on this server are made-up samples for a demo. Do not pay their UPI links.

## Connect

- MCP server (Streamable HTTP, no sign-in): ${base}/mcp
- Tools: find_restaurants, get_menu, check_availability, place_order
- Always ask the person to confirm items and total before place_order.

## Data

- Registry of restaurants: ${base}/registry.json
- Discovery file: ${base}/.well-known/duzo.json
- Menu files: ${base}/r/{restaurant_id}/menu.json

## Project

- Spec, server and tests (MIT): ${OPERATOR.repo}
- Website: ${base}/
`;
}

export function wellKnown(base) {
  return {
    name: 'Duzo',
    description: 'Open menu and ordering standard for restaurant-owned agent ordering. All restaurants on this server are made-up samples.',
    spec: 'duzo-menu/0.1',
    mcp_endpoint: `${base}/mcp`,
    registry: `${base}/registry.json`,
    menu_url_template: `${base}/r/{restaurant_id}/menu.json`,
    source: OPERATOR.repo,
    licence: 'MIT',
    contact: OPERATOR.email,
  };
}
