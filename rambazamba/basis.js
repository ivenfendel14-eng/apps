// Grundlagen: React-Helfer, Icons, Töne, Speicher, Karten, gemeinsame Bausteine
const { useState, useEffect, useRef, createContext, useContext } = React;
const html = htm.bind((t, p, ...c) => {
  if (typeof t === 'string' && p && 'class' in p) { const { class: k, ...r } = p; p = { ...r, className: k }; }
  return React.createElement(t, p, ...c);
});
const DUNKEL = '#17120f', AKZENT = ['#ffd23d'];
const Ctx = createContext(null);
const useApp = () => useContext(Ctx);

function Icon({ n, s = 24, w = 2.2, ...rest }) {
  const def = lucide.icons[n] || lucide.icons.Circle;
  const kids = def[0] === 'svg' ? def[2] : def;
  return React.createElement('svg', { width: s, height: s, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { flex: 'none' }, ...rest },
    kids.map(([t, a], i) => React.createElement(t, { key: i, ...a })));
}

const zufall = n => Math.floor(Math.random() * n);
const mischen = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = zufall(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const neueId = () => Date.now().toString(36) + zufall(1e6).toString(36);
const namen = l => l.map(p => p.name).join(', ');

// ---------- Töne (Web Audio, ohne Dateien) ----------
const Ton = {
  stumm: false, ac: null,
  an() {
    if (this.stumm) return null;
    try {
      if (!this.ac) try { navigator.audioSession.type = 'playback'; } catch {} // Ton auch bei stummem iPhone
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
      return this.ac;
    } catch { return null; }
  },
  ton(f, dauer, typ = 'sine', laut = .2, ab = 0, f2) {
    const a = this.an(); if (!a) return;
    const t = a.currentTime + ab, o = a.createOscillator(), g = a.createGain();
    o.type = typ; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dauer);
  },
  rausch(dauer, laut, filter, ab = 0) {
    const a = this.an(); if (!a) return;
    const n = Math.floor(a.sampleRate * dauer), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const q = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    q.buffer = b; f.type = 'lowpass'; f.frequency.value = filter; g.gain.value = laut;
    q.connect(f).connect(g).connect(a.destination); q.start(a.currentTime + ab);
  },
  tick(hoch) { this.ton(hoch ? 1500 : 1050, .05, 'square', .12); },
  tipp() { this.ton(520, .06, 'triangle', .12); },
  richtig() { this.ton(880, .18, 'sine', .25); this.ton(1320, .35, 'sine', .25, .1); },
  falsch() { this.ton(160, .4, 'sawtooth', .18); this.ton(120, .4, 'square', .1, .05); },
  knall() { this.rausch(1.6, 1, 900); this.ton(120, 1.2, 'sine', .7, 0, 28); vibriere([400, 80, 700]); },
  trommel() { for (let i = 0; i < 16; i++) this.rausch(.09, .15 + i * .018, 1800, i * .06); this.rausch(.5, .6, 6000, .98); },
  sieg() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, .3, 'triangle', .22, i * .11)); },
  gong() { this.ton(196, 1.6, 'sine', .35); this.ton(294, 1.2, 'sine', .15); }
};
const vibriere = m => { try { navigator.vibrate && navigator.vibrate(m); } catch {} };
// iPhones kennen navigator.vibrate nicht. Ein unsichtbarer Schalter gibt dort je nach iOS-Version ein kurzes Klopfen.
let klopfer = null;
function klopfe(abstaende) {
  if (navigator.vibrate) return;
  try {
    if (!klopfer) { klopfer = document.createElement('label'); klopfer.setAttribute('aria-hidden', 'true'); klopfer.style.cssText = 'position:fixed;left:-99px;opacity:0;pointer-events:none'; klopfer.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(klopfer); }
    abstaende.forEach(ms => setTimeout(() => klopfer.click(), ms));
  } catch {}
}
// Richtig: ein langes Brummen und hoher Ton. Übersprungen: zweimal kurz und tiefer Ton.
const Signal = {
  richtig() { vibriere(450); klopfe([0, 60, 120, 180, 240, 300, 360, 420]); Ton.ton(784, .16, 'triangle', .5); Ton.ton(1175, .16, 'triangle', .5, .12); Ton.ton(1568, .4, 'triangle', .5, .24); },
  weiter() { vibriere([110, 130, 110]); klopfe([0, 240]); Ton.ton(210, .16, 'square', .3); Ton.ton(165, .24, 'square', .3, .24); }
};
addEventListener('pointerdown', () => Ton.an());

// ---------- Erzählstimme ----------
let claudeStimme = null;
try { window.claude && window.claude.use && window.claude.use('tts').then(t => { claudeStimme = t; }).catch(() => {}); } catch {}
function sprich(text) {
  if (Ton.stumm) return;
  const selbst = () => { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} };
  if (claudeStimme) claudeStimme.speak(text, { language: 'de' }).catch(e => { if (!e || (e.code !== 'viewer_stopped' && e.code !== 'replaced')) selbst(); });
  else selbst();
}
function still() { try { speechSynthesis.cancel(); } catch {} try { claudeStimme && claudeStimme.stop(); } catch {} }

// ---------- Speicher ----------
const LAGER = 'rambazamba.v1';
const START = { profile: [], aktiv: [], stufe: 's', strafen: true, stumm: false, kats: Object.keys(KATEGORIEN), opt: {}, eigene: [], weg: {} };
function laden() { try { return { ...START, ...JSON.parse(localStorage.getItem(LAGER) || '{}') }; } catch { return { ...START }; } }
function sichern(db) { try { localStorage.setItem(LAGER, JSON.stringify(db)); return true; } catch { return false; } }

const STUFEN = {
  f: { name: 'Familie', text: 'Harmlos und witzig, für alle', icon: 'Baby', farbe: AKZENT },
  s: { name: 'Freunde', text: 'Lustig und leicht frech, ab 14', icon: 'Users', farbe: AKZENT },
  w: { name: 'Wild', text: 'Mutig, ehrlich, richtig schwer', icon: 'Flame', farbe: AKZENT }
};
const AVATARE = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐯', '🐵', '🐧', '🦖', '🐲', '🦈', '🤖', '👽', '👻', '🤠', '🥷', '🧙', '🧛', '🦸', '😎', '🤡', '🍕', '🔥'];

// ---------- Karten ----------
const KARTEN = {};
{
  const wort = (sp, quelle) => { KARTEN[sp] = []; for (const l in quelle) for (const c in quelle[l]) for (const x of quelle[l][c].split('|')) KARTEN[sp].push({ l, c, t: x.split('/').map(s => s.trim()) }); };
  const zeile = (sp, quelle, x) => { KARTEN[sp] = KARTEN[sp] || []; for (const l in quelle) for (const r of quelle[l].split('\n')) { const t = r.split(' // ').map(s => s.trim()); KARTEN[sp].push(sp === 'fake' ? { l, t: t.slice(1), x: t[0] } : { l, t, x }); } };
  wort('impostor', IMPOSTOR); wort('stirn', STIRN); wort('tabu', TABU);
  zeile('wop', WAHRHEIT, 'w'); zeile('wop', PFLICHT, 'p');
  zeile('luegner', LUEGNER); zeile('fake', FAKT); zeile('eher', EHER); zeile('nenne', NENNE); zeile('bombe', BOMBE); zeile('nie', NIE); zeile('dilemma', DILEMMA);
}
const MIT_KAT = ['impostor', 'stirn', 'tabu'];
// Freunde nimmt bei neutralen Spielen Familie dazu, Wild nimmt Freunde dazu
const stufenFuer = (sp, l) => l === 'f' ? ['f'] : l === 'w' ? ['w', 's'] : ['wop', 'eher', 'nie', 'dilemma'].includes(sp) ? ['s'] : ['s', 'f'];
function stapel(sp, db, x) {
  const l = stufenFuer(sp, db.stufe);
  return [...KARTEN[sp] || [], ...db.eigene.filter(e => e.sp === sp)].filter(k => l.includes(k.l) && (!x || k.x === x) && (!MIT_KAT.includes(sp) || !k.c || db.kats.includes(k.c)));
}

// ---------- Bausteine ----------
const verlauf = f => ({ background: f[0] });

// Im Spiel sind Hauptknöpfe weiß, damit sie sich von der bunten Karte abheben
function Knopf({ farbe, icon, children, klein, leer, style, class: k = '', ...rest }) {
  const st = leer ? {} : { background: !farbe ? AKZENT[0] : farbe.spiel ? '#fff' : farbe[0], color: DUNKEL };
  return html`<button ...${rest} style=${{ ...st, ...style }} class=${`druck flex items-center justify-center gap-2 rounded-2xl font-bold disabled:opacity-40 ${klein ? 'min-h-11 px-4 text-base' : 'min-h-14 px-5 text-lg w-full'} ${leer ? 'bg-karte text-hell border border-kante' : ''} ${k}`}>
    ${children}</button>`;
}
const GESICHTSFARBEN = ['#ff8fb8', '#ffd23d', '#7fe08a', '#6cc6ff', '#c79bff', '#ff9d5c', '#5fdccf'];
const personFarbe = p => GESICHTSFARBEN[[...String(p.id || 'neu')].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 7];
function Bild({ p, s = 56 }) {
  return html`<span class="grid place-items-center overflow-hidden rounded-full shrink-0" style=${{ background: personFarbe(p), width: s, height: s, fontSize: s * .55, lineHeight: 1 }}>
    ${p.foto ? html`<img src=${p.foto} alt="" class="w-full h-full object-cover" draggable="false" />` : p.avatar}</span>`;
}
const Titel = ({ children, class: k = '' }) => html`<h2 class=${`font-bold text-2xl leading-snug text-balance ${k}`}>${children}</h2>`;
const Seite = ({ children, class: k = '' }) => html`<div class=${`rein flex flex-1 flex-col gap-5 ${k}`}>${children}</div>`;
const TEAMFARBEN = ['#ff6b8a', '#4fd8ff', '#ffe14d', '#7df07a'];

function Dialog({ titel, children, zu }) {
  useEffect(() => { const f = e => e.key === 'Escape' && zu(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  return html`<div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70" onClick=${e => e.target === e.currentTarget && zu()}>
    <div role="dialog" aria-modal="true" aria-label=${titel} class="rein w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-karte p-5 flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3"><${Titel}>${titel}<//><button aria-label="Schließen" onClick=${zu} class="grid place-items-center size-11 rounded-full bg-kante"><${Icon} n="X" /></button></div>
      ${children}</div></div>`;
}

// Zeigt Geheimes nur, solange der Finger drückt
function Halten({ farbe, children, onGesehen }) {
  const [auf, setAuf] = useState(false);
  const zu = () => setAuf(false);
  const oeffnen = () => { setAuf(true); onGesehen && onGesehen(); };
  useEffect(() => {
    const v = () => document.hidden && zu();
    ['blur', 'pointerup', 'pointercancel'].forEach(e => addEventListener(e, zu)); document.addEventListener('visibilitychange', v);
    return () => { ['blur', 'pointerup', 'pointercancel'].forEach(e => removeEventListener(e, zu)); document.removeEventListener('visibilitychange', v); };
  }, []);
  return html`<button data-halten onPointerDown=${e => { e.preventDefault(); oeffnen(); }} onContextMenu=${e => e.preventDefault()}
    onKeyDown=${e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) oeffnen(); } }} onKeyUp=${zu}
    class="halten w-full flex-1 min-h-72 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 text-center border-2 border-kante"
    style=${auf ? { background: 'var(--ton)', color: DUNKEL, borderColor: 'var(--ton)' } : { background: 'var(--color-karte)' }}>
    ${auf ? children : html`<${Icon} n="Fingerprint" s=${64} w=${1.5} /><span class="text-lg font-medium">Gedrückt halten zum Aufdecken</span><span class="text-matt">Beim Loslassen ist alles wieder verdeckt</span>`}
  </button>`;
}

// Handy geht reihum, jeder schaut seine geheime Karte an
function Reihum({ players, farbe, geheim, fertig }) {
  const [i, setI] = useState(0), [ges, setGes] = useState(false);
  const p = players[i];
  return html`<${Seite} key=${i}>
    <div class="flex items-center gap-4"><${Bild} p=${p} s=${72} /><div><p class="text-matt">Gib das Handy an (${i + 1}/${players.length})</p><${Titel}>${p.name}<//></div></div>
    <${Halten} farbe=${farbe} onGesehen=${() => setGes(true)}>${geheim(p)}<//>
    <${Knopf} farbe=${farbe} disabled=${!ges} onClick=${() => { Ton.tipp(); setGes(false); i + 1 < players.length ? setI(i + 1) : fertig(); }}>${i + 1 < players.length ? 'Verdeckt weitergeben' : 'Alle haben geschaut'}<//>
  <//>`;
}

function Wahl({ players, onWahl, zusatz, aus = [] }) {
  return html`<div class="grid grid-cols-3 gap-3">${players.map(p => html`<button key=${p.id} disabled=${aus.includes(p.id)} onClick=${() => { Ton.tipp(); onWahl(p); }}
    class="druck flex flex-col items-center gap-2 rounded-2xl bg-karte p-3 min-h-28 disabled:opacity-30 border-2 border-transparent"><${Bild} p=${p} s=${60} /><span class="font-bold max-w-full truncate">${p.name}</span>${zusatz && zusatz(p)}</button>`)}</div>`;
}

// Jeder tippt nacheinander auf ein Profilbild
function Abstimmung({ waehler, kandidaten, frage, selbst, farbe, fertig }) {
  const [st, setSt] = useState([]);
  const dran = waehler[st.length];
  return html`<${Seite}>
    <${Titel}>${frage}<//>
    <div class="flex items-center gap-3 min-h-14 rounded-2xl bg-karte p-3">${dran ? html`<${Bild} p=${dran} s=${40} /><span class="font-bold">${dran.name} tippt (${st.length + 1}/${waehler.length})</span>` : html`<span class="font-bold">Alle haben abgestimmt</span>`}
      ${st.length > 0 && html`<button aria-label="Letzte Stimme zurücknehmen" class="ml-auto grid place-items-center size-11 rounded-full bg-kante" onClick=${() => setSt(st.slice(0, -1))}><${Icon} n="Undo2" s=${20} /></button>`}</div>
    <${Wahl} players=${kandidaten} aus=${!dran ? kandidaten.map(k => k.id) : selbst ? [] : [dran.id]} onWahl=${k => setSt([...st, k.id])} />
    ${!dran && html`<${Knopf} farbe=${farbe} icon="Eye" onClick=${() => { Ton.trommel(); const m = {}; waehler.forEach((w, i) => m[w.id] = st[i]); fertig(m); }}>Auswerten<//>`}
  <//>`;
}
// Meiste Stimmen; bei Gleichstand mehrere
function spitze(stimmen) {
  const z = {}; Object.values(stimmen).forEach(k => z[k] = (z[k] || 0) + 1);
  const m = Math.max(0, ...Object.values(z));
  return { ids: Object.keys(z).filter(k => z[k] === m), z };
}

// Countdown in Sekunden
function useUhr(sek, laeuft, amEnde) {
  const [rest, setRest] = useState(sek);
  const cb = useRef(amEnde); cb.current = amEnde;
  const uebrig = useRef(sek * 1000);
  useEffect(() => {
    if (!laeuft) return;
    const ende = Date.now() + uebrig.current; let letzte = null;
    const iv = setInterval(() => {
      const ms = ende - Date.now(); uebrig.current = Math.max(0, ms);
      const s = Math.max(0, Math.ceil(ms / 1000));
      if (s !== letzte) { letzte = s; setRest(s); if (s <= 10 && s > 0) Ton.tick(s <= 3); }
      if (ms <= 0) { clearInterval(iv); cb.current && cb.current(); }
    }, 100);
    return () => clearInterval(iv);
  }, [laeuft]);
  return [rest, s => { uebrig.current = s * 1000; setRest(s); }];
}
const alsZeit = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

function Diskussion({ min, farbe, text, weiter }) {
  const [l, setL] = useState(true), [zuEnde, setZuEnde] = useState(false);
  const [rest] = useUhr(min * 60, l, () => { setZuEnde(true); Ton.gong(); vibriere(400); });
  return html`<${Seite} class="items-center text-center"><${Titel}>${zuEnde ? 'Zeit ist um!' : 'Diskutiert!'}<//>
    <p class="text-lg text-matt max-w-md">${text}</p>
    <div class="font-bold text-7xl tabular-nums my-auto" style=${{ color: farbe[0] }} aria-live="off">${alsZeit(rest)}</div>
    ${!zuEnde && html`<${Knopf} leer=${true} icon=${l ? 'Pause' : 'Play'} onClick=${() => setL(!l)}>${l ? 'Pause' : 'Weiter'}<//>`}
    <${Knopf} farbe=${farbe} icon="Vote" onClick=${weiter}>Zur Abstimmung<//><//>`;
}
