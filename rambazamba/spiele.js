// Alle 12 Spiele. Jedes bekommt { players, farbe, opt, ende, teams, mem } und ruft am Schluss ende({titel,text,sieger,verlierer,extra})
const Karte = ({ farbe, children, class: k = '' }) => html`<div class=${`rein bunt rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center ${k}`}>${children}</div>`;
const Gross = ({ children }) => html`<span class="font-bold text-4xl leading-tight text-balance max-w-full [overflow-wrap:anywhere] hyphens-auto">${children}</span>`;
const ohne = (alle, weg) => alle.filter(p => !weg.some(w => w.id === p.id));

// 1 ---------- Impostor ----------
function Impostor({ players, farbe, opt, ende, nochmal }) {
  const { ziehen } = useApp();
  const [r] = useState(() => {
    const k = ziehen('impostor'), dreh = Math.random() < .5 && k.t[1];
    return { k, wort: dreh ? k.t[1] : k.t[0], falsch: dreh ? k.t[0] : k.t[1], imp: mischen(players).slice(0, opt.anzahl).map(p => p.id), start: players[zufall(players.length)] };
  });
  const [ph, setPh] = useState('rollen');
  const imps = players.filter(p => r.imp.includes(p.id)), crew = ohne(players, imps), mehr = imps.length > 1;
  if (ph === 'rollen') return html`<${Reihum} players=${players} farbe=${farbe} fertig=${() => setPh('start')} geheim=${p => {
    const imp = r.imp.includes(p.id);
    if (!imp) return html`<span class="text-lg font-bold">Dein geheimes Wort</span><${Gross}>${r.wort}<//>`;
    const aehnlich = opt.modus === 'aehnlich' && r.falsch;
    return html`<${Icon} n="VenetianMask" s=${56} /><${Gross}>Du bist der Impostor<//>${aehnlich ? html`<span class="text-lg text-matt">Ähnliches Wort</span><span class="font-bold text-3xl">${r.falsch}</span>` : html`<span class="text-lg">${opt.tipp && r.k.c ? 'Tipp: ' + KATEGORIEN[r.k.c] : 'Tu so, als würdest du das Wort kennen.'}</span>`}`;
  }} />`;
  if (ph === 'start') return html`<${Seite}><${Karte} class="flex-1"><${Bild} p=${r.start} s=${140} /><${Gross}>${r.start.name} fängt an<//><//><${Knopf} farbe=${farbe} onClick=${() => setPh('frage')}>Weiter<//><//>`;
  if (ph === 'frage') return html`<${Seite}><${Karte} class="flex-1"><${Icon} n="VenetianMask" s=${80} w=${1.5} /><${Gross}>Impostor aufdecken?<//><span class="text-matt text-lg">Erst tippen, wenn ihr euch entschieden habt.</span><//><${Knopf} farbe=${farbe} icon="Eye" onClick=${() => { Ton.trommel(); setPh('auf'); }}>Aufdecken<//><button class="min-h-11 text-matt underline" onClick=${() => setPh('start')}>Zurück</button><//>`;
  return html`<${Enthuellung} titel=${mehr ? 'Die Impostor waren' : 'Der Impostor war'} leute=${imps} einer="Impostor" farbe=${farbe} nochmal=${nochmal}
    text=${html`Das Wort war <b>${r.wort}</b>${opt.modus === 'aehnlich' && r.falsch ? html`<br />Impostor-Wort: <b>${r.falsch}</b>` : ''}`}
    gruppe=${() => ende({ titel: 'Die Gruppe gewinnt!', text: '', sieger: crew, verlierer: imps })} allein=${() => ende({ titel: 'Impostor gewinnt!', text: '', sieger: imps, verlierer: crew })} />`;
}
function Enthuellung({ titel, leute, text, einer, gruppe, allein, farbe, nochmal }) {
  const mehr = leute.length > 1;
  return html`<${Seite}><${Karte} class="flex-1"><span class="text-lg text-matt">${titel}</span>
      <div class="flex flex-wrap justify-center gap-6">${leute.map(p => html`<div key=${p.id} class="flex flex-col items-center gap-3"><${Bild} p=${p} s=${mehr ? 100 : 150} /><span class=${`font-bold leading-tight ${mehr ? 'text-2xl' : 'text-4xl'}`}>${p.name}</span></div>`)}</div>
      <p class="text-lg text-balance">${text}</p><//>
    <p class="text-center text-matt">Wer hat gewonnen?</p>
    <div class="grid grid-cols-2 gap-3"><${Knopf} leer=${true} onClick=${gruppe}>Gruppe<//><${Knopf} leer=${true} onClick=${allein}>${einer}<//></div>
    <${Knopf} farbe=${farbe} icon="RotateCw" onClick=${nochmal}>Nochmal ohne Wertung<//><//>`;
}

// 2 ---------- Werwölfe ----------
const ROLLEN = {
  wolf: ['Werwolf', 'PawPrint', 'Wähle nachts mit deinem Rudel ein Opfer.'], seherin: ['Seherin', 'Eye', 'Sieh jede Nacht nach, ob jemand ein Werwolf ist.'],
  hexe: ['Hexe', 'FlaskConical', 'Du hast einen Heiltrank und ein Gift, jeweils einmal.'], jaeger: ['Jäger', 'Crosshair', 'Wenn du stirbst, nimmst du jemanden mit.'],
  amor: ['Amor', 'HeartHandshake', 'Verkupple in der ersten Nacht zwei Personen.'], dorf: ['Dorfbewohner', 'House', 'Finde heraus, wer die Werwölfe sind.']
};
const wolfZahl = n => n < 7 ? 1 : n < 12 ? 2 : n < 16 ? 3 : 4;
function rollenBauen(n, opt) {
  const l = [...Array(wolfZahl(n)).fill('wolf'), 'seherin'];
  if (opt.hexe) l.push('hexe'); if (opt.jaeger) l.push('jaeger'); if (opt.amor) l.push('amor');
  while (l.length < n) l.push('dorf');
  return l.slice(0, n);
}
// Wer stirbt mit? Verliebte folgen einander
function tote(ids, tot, paar) {
  const neu = ids.filter(i => i && !tot.includes(i));
  if (paar.length && neu.some(i => paar.includes(i))) paar.forEach(i => !neu.includes(i) && !tot.includes(i) && neu.push(i));
  return [...new Set(neu)];
}
function wolfSieg(rollen, tot, paar) {
  const l = Object.keys(rollen).filter(i => !tot.includes(i)), w = l.filter(i => rollen[i] === 'wolf').length;
  if (!l.length) return 'keiner';
  if (l.length === 2 && paar.length && paar.every(i => l.includes(i)) && w === 1) return 'liebe';
  if (!w) return 'dorf'; if (w >= l.length - w) return 'wolf'; return null;
}
function Schlaf({ text, ms, weiter }) {
  const cb = useRef(weiter); cb.current = weiter;
  useEffect(() => { sprich(text); const t = setTimeout(() => cb.current(), ms); return () => clearTimeout(t); }, []);
  return html`<${Seite} class="items-center justify-center text-center"><${Icon} n="Moon" s=${96} w=${1.4} /><${Titel}>${text}<//><button class="min-h-11 px-4 mt-8 text-matt underline" onClick=${() => { still(); weiter(); }}>Überspringen</button><//>`;
}
function Werwolf({ players, farbe, opt, ende }) {
  const [rollen] = useState(() => { const r = mischen(rollenBauen(players.length, opt)), o = {}; players.forEach((p, i) => o[p.id] = r[i]); return o; });
  const [g, setG] = useState({ tot: [], paar: [], heil: true, gift: true, nacht: 0 });
  const [ph, setPh] = useState(['rollen']), [n, setN] = useState({});
  useEffect(() => still, []);
  const P = id => players.find(p => p.id === id), lebt = players.filter(p => !g.tot.includes(p.id));
  const hat = r => players.some(p => rollen[p.id] === r), lebtR = r => lebt.some(p => rollen[p.id] === r);
  const reihe = nr => [nr === 1 && hat('amor') && 'amor', 'seherin', 'wolf', hat('hexe') && 'hexe'].filter(Boolean);
  const auf = { amor: 'Amor, wach auf und nimm das Handy.', seherin: 'Seherin, wach auf und nimm das Handy.', wolf: 'Werwölfe, wacht auf und wählt ein Opfer.', hexe: 'Hexe, wach auf und nimm das Handy.' };
  const zu = { amor: 'Amor, schlaf wieder ein.', seherin: 'Seherin, schlaf wieder ein.', wolf: 'Werwölfe, schlaft wieder ein.', hexe: 'Hexe, schlaf wieder ein.' };
  const neueNacht = () => { const nr = g.nacht + 1; setG({ ...g, nacht: nr }); setN({}); setPh(['einschlafen', nr]); };
  const danach = r => {
    if (r === 'amor') return setPh(['verliebt']);
    const l = reihe(g.nacht), i = l.indexOf(r);
    if (i + 1 < l.length) return setPh(['auf', l[i + 1]]);
    still(); Ton.gong(); sterben([n.opfer !== n.heilt ? n.opfer : null, n.gift], 'nacht');
  };
  const pruefen = (tot, wann) => {
    const s = wolfSieg(rollen, tot, g.paar);
    if (!s) return wann === 'nacht' ? setPh(['reden']) : neueNacht();
    const w = players.filter(p => rollen[p.id] === 'wolf'), d = ohne(players, w), paar = g.paar.map(P);
    const extra = html`<ul class="grid gap-1">${players.map(p => html`<li key=${p.id}>${p.name}: <b>${ROLLEN[rollen[p.id]][0]}</b>${g.paar.includes(p.id) ? ' (verliebt)' : ''}</li>`)}</ul>`;
    ende(s === 'liebe' ? { titel: 'Die Liebe gewinnt!', text: `${namen(paar)} haben überlebt.`, sieger: paar, verlierer: ohne(players, paar), extra }
      : s === 'dorf' ? { titel: 'Das Dorf gewinnt!', text: 'Alle Werwölfe sind besiegt.', sieger: d, verlierer: w, extra }
      : s === 'wolf' ? { titel: 'Die Werwölfe gewinnen!', text: 'Das Dorf ist verloren.', sieger: w, verlierer: d, extra }
      : { titel: 'Niemand gewinnt', text: 'Alle sind ausgeschieden.', sieger: [], verlierer: [], extra });
  };
  const sterben = (ids, wann) => { const neu = tote(ids, g.tot, g.paar); setG({ ...g, tot: [...g.tot, ...neu] }); setPh(['tot', neu, wann]); };
  const [a, b, c] = ph;

  if (a === 'rollen') return html`<${Reihum} players=${players} farbe=${farbe} fertig=${neueNacht} geheim=${p => { const r = ROLLEN[rollen[p.id]]; const rudel = players.filter(x => rollen[x.id] === 'wolf' && x !== p);
    return html`<${Icon} n=${r[1]} s=${56} /><${Gross}>${r[0]}<//><span class="text-lg">${r[2]}</span>${rollen[p.id] === 'wolf' && rudel.length > 0 && html`<b>Dein Rudel: ${namen(rudel)}</b>`}`; }} />`;
  if (a === 'einschlafen') return html`<${Schlaf} key=${'e' + b} text=${`Nacht ${b}. Legt das Handy in die Mitte. Alle schließen die Augen.`} ms=${8000} weiter=${() => setPh(['auf', reihe(b)[0]])} />`;
  if (a === 'auf') return html`<${Schlaf} key=${'a' + b} text=${auf[b]} ms=${5000} weiter=${() => setPh([lebtR(b) ? 'handeln' : 'warten', b])} />`;
  if (a === 'warten') return html`<${Schlaf} key=${'w' + b} text="…" ms=${6000 + zufall(4000)} weiter=${() => setPh(['zu', b])} />`;
  if (a === 'zu') return html`<${Schlaf} key=${'z' + b} text=${zu[b]} ms=${5000} weiter=${() => danach(b)} />`;
  if (a === 'handeln') {
    const fertig = () => setPh(['zu', b]);
    if (b === 'amor') { const w = n.paar || []; return html`<${Seite}><${Titel}>Wer verliebt sich?<//><p class="text-lg text-matt">Wähle zwei Personen. Stirbt eine, stirbt auch die andere.</p>
      <${Wahl} players=${players} zusatz=${p => w.includes(p.id) && html`<${Icon} n="Heart" s=${20} />`} onWahl=${p => setN({ paar: w.includes(p.id) ? w.filter(i => i !== p.id) : [...w, p.id].slice(-2) })} />
      <${Knopf} farbe=${farbe} icon="Heart" disabled=${w.length < 2} onClick=${() => { setG({ ...g, paar: w }); fertig(); }}>Verkuppeln<//><//>`; }
    if (b === 'seherin') return n.gesehen ? html`<${Seite}><${Karte} class="flex-1"><${Bild} p=${P(n.gesehen)} s=${110} /><${Gross}>${P(n.gesehen).name}<//><span class="text-xl font-bold">${rollen[n.gesehen] === 'wolf' ? 'ist ein Werwolf!' : 'ist kein Werwolf.'}</span><//><${Knopf} farbe=${farbe} onClick=${fertig}>Verstanden<//><//>`
      : html`<${Seite}><${Titel}>Wen willst du prüfen?<//><${Wahl} players=${lebt.filter(p => rollen[p.id] !== 'seherin')} onWahl=${p => setN({ ...n, gesehen: p.id })} /><//>`;
    if (b === 'wolf') return html`<${Seite}><${Titel}>Wen fresst ihr?<//><p class="text-lg text-matt">Einigt euch leise.</p><${Wahl} players=${lebt.filter(p => rollen[p.id] !== 'wolf')} zusatz=${p => n.opfer === p.id && html`<${Icon} n="PawPrint" s=${20} />`} onWahl=${p => setN({ ...n, opfer: p.id })} /><${Knopf} farbe=${farbe} icon="PawPrint" disabled=${!n.opfer} onClick=${fertig}>Fressen<//><//>`;
    return html`<${Seite}><${Titel}>Deine Tränke<//>
      ${g.heil && n.opfer && html`<div class="flex items-center gap-3 rounded-2xl bg-karte p-4"><${Bild} p=${P(n.opfer)} /><p class="flex-1">Die Werwölfe haben <b>${P(n.opfer).name}</b> erwischt.</p><${Knopf} klein=${true} farbe=${['#7fe08a']} onClick=${() => { setN({ ...n, heilt: n.opfer }); setG({ ...g, heil: false }); }}>Heilen<//></div>`}
      ${n.heilt && html`<p class="rounded-2xl bg-karte p-4">${P(n.heilt).name} ist gerettet.</p>`}
      ${n.gift ? html`<p class="rounded-2xl bg-karte p-4">${P(n.gift).name} bekommt das Gift.</p>` : g.gift ? html`<p class="text-lg">Gift benutzen? Tippe auf eine Person.</p><${Wahl} players=${lebt.filter(p => rollen[p.id] !== 'hexe')} onWahl=${p => { setN({ ...n, gift: p.id }); setG({ ...g, gift: false }); }} />` : html`<p class="text-matt">Dein Gift ist verbraucht.</p>`}
      <${Knopf} farbe=${farbe} onClick=${fertig}>Fertig<//><//>`;
  }
  if (a === 'verliebt') return html`<${Zwischen} farbe=${farbe} text="Alle öffnen kurz die Augen. Gebt das Handy herum, dann weiß jeder, ob er verliebt ist." weiter=${() => setPh(['paarschau'])} />`;
  if (a === 'paarschau') return html`<${Reihum} players=${players} farbe=${farbe} fertig=${() => setPh(['wieder'])} geheim=${p => g.paar.includes(p.id) ? html`<${Icon} n="Heart" s=${72} /><${Gross}>Verliebt in ${P(g.paar.find(i => i !== p.id)).name}<//>` : html`<${Icon} n="HeartOff" s=${72} /><${Gross}>Nicht verliebt<//>`} />`;
  if (a === 'wieder') return html`<${Schlaf} text="Handy in die Mitte. Alle schließen wieder die Augen." ms=${7000} weiter=${() => setPh(['auf', 'seherin'])} />`;
  if (a === 'tot') { const jg = b.some(i => rollen[i] === 'jaeger');
    return html`<${Seite}><${Titel}>${c === 'nacht' ? 'Der Morgen ist da' : c === 'tag' ? 'Das Dorf hat entschieden' : 'Der Schuss fällt'}<//>
      ${b.length ? b.map(i => html`<${Karte} key=${i} farbe=${farbe}><${Bild} p=${P(i)} s=${90} /><${Gross}>${P(i).name}<//><span class="text-lg font-bold">ist raus und war ${ROLLEN[rollen[i]][0]}</span><//>`) : html`<${Karte} farbe=${farbe} class="flex-1"><${Icon} n="Sun" s=${80} /><${Gross}>Niemand ist gestorben<//><//>`}
      <div class="mt-auto"><${Knopf} farbe=${farbe} onClick=${() => { const w = c === 'nacht' || c === 'jn' ? 'nacht' : 'tag'; jg ? setPh(['schuss', w]) : pruefen(g.tot, w); }}>Weiter<//></div><//>`; }
  if (a === 'schuss') return html`<${Seite}><${Titel}>Der Jäger schießt!<//><p class="text-lg text-matt">Wen nimmst du mit?</p>${lebt.length ? html`<${Wahl} players=${lebt} onWahl=${p => { Ton.knall(); sterben([p.id], b === 'nacht' ? 'jn' : 'jt'); }} />` : html`<${Knopf} onClick=${() => pruefen(g.tot, b)}>Niemand mehr da<//>`}<//>`;
  if (a === 'reden') return html`<${Diskussion} key=${g.nacht} min=${opt.zeit} farbe=${farbe} text="Wer verhält sich verdächtig? Nur wer noch lebt, darf reden." weiter=${() => setPh(['wahl'])} />`;
  return html`<${Abstimmung} key=${'v' + g.nacht} waehler=${lebt} kandidaten=${lebt} frage="Wer ist ein Werwolf?" farbe=${farbe} fertig=${m => { const s = spitze(m); sterben(s.ids.length === 1 ? s.ids : [], 'tag'); }} />`;
}
const Zwischen = ({ text, weiter, farbe, icon = 'Smartphone' }) => html`<${Seite} class="justify-center text-center items-center"><${Icon} n=${icon} s=${90} w=${1.4} /><${Titel}>${text}<//><${Knopf} farbe=${farbe} onClick=${weiter}>Weiter<//><//>`;

// 3 + 9 ---------- Stirnraten und Tabu-Blitz ----------
let kippErlaubt = false;
async function kippenAn() {
  try { const p = window.claude && window.claude.use && await Promise.race([window.claude.use('permissions'), new Promise(r => setTimeout(r, 3000))]); if (p) await p.request(['motion']); } catch {}
  try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return false; } catch { return false; }
  return new Promise(r => { const f = e => { if (e.beta != null) { fertig(true); } }; const fertig = v => { removeEventListener('deviceorientation', f); clearTimeout(t); r(v); }; const t = setTimeout(() => fertig(false), 1200); addEventListener('deviceorientation', f); });
}
// Lage des Handys: hoch = wohin zeigt der Bildschirm (1 = zur Decke, -1 = zum Boden), seite = welche lange Kante ist oben
function lage(e) {
  const r = Math.PI / 180, cb = Math.cos(e.beta * r);
  return { hoch: cb * Math.cos(e.gamma * r), seite: -cb * Math.sin(e.gamma * r) };
}
// Legt den Inhalt immer quer, auch wenn das Handy die Drehung gesperrt hat
function Quer({ children, grund = 'var(--color-nacht)', dreh = 1 }) {
  const mass = () => ({ b: innerWidth, h: innerHeight });
  const [m, setM] = useState(mass);
  useEffect(() => { const f = () => setM(mass()); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  const hochkant = m.h > m.b;
  return html`<div class="fixed inset-0 z-30 overflow-hidden" style=${{ background: grund }}><div data-quer class="absolute left-1/2 top-1/2 flex flex-col" style=${{ width: hochkant ? m.h : m.b, height: hochkant ? m.b : m.h, transform: `translate(-50%,-50%)${hochkant ? ` rotate(${90 * dreh}deg)` : ''}` }}>${children}</div></div>`;
}
// Schrift so groß, dass das längste Wort in eine Zeile passt
const querSchrift = (t, knoepfe) => `min(${(86 / (Math.max(5, ...t.split(/[\s-]+/).map(w => w.length)) * .66)).toFixed(1)}vmax, ${(t.split(' ').length > 2 ? [18, 14] : [25, 19])[+knoepfe]}vmin)`;

function Zeitspiel({ tabu, players, farbe, opt, ende, teams, mem }) {
  const { ziehen } = useApp();
  const [reihe] = useState(() => { const s = (mem.current.start || 0) % players.length; mem.current.start = s + 1; return [...players.slice(s), ...players.slice(0, s)]; });
  const [i, setI] = useState(0), [ph, setPh] = useState('bereit'), [k, setK] = useState(null), [liste, setListe] = useState([]), [pkt, setPkt] = useState({}), [z, setZ] = useState(3), [kipp, setKipp] = useState(kippErlaubt ? 'an' : ''), [blitz, setBlitz] = useState(null), [dreh, setDreh] = useState(1);
  const p = reihe[i], sp = tabu ? 'tabu' : 'stirn';
  const [rest, setRest] = useUhr(opt.zeit, ph === 'los', () => { Ton.gong(); vibriere(500); setPh('fertig'); });
  useEffect(() => { if (ph !== 'zaehlen') return; if (z === 0) { Ton.richtig(); setK(ziehen(sp)); setPh('los'); return; } Ton.tick(); const t = setTimeout(() => setZ(z - 1), 800); return () => clearTimeout(t); }, [ph, z]);
  const blitzUhr = useRef(); useEffect(() => () => clearTimeout(blitzUhr.current), []);
  const werten = w => {
    if (ph !== 'los' || !k || blitz) return;
    setListe([...liste, [k.t[0], w]]);
    if (tabu) { w === 1 ? Ton.richtig() : w === -1 ? Ton.falsch() : Ton.tipp(); vibriere(w === 1 ? 60 : [60, 40, 60]); setK(ziehen(sp)); return; }
    w === 1 ? Signal.richtig() : Signal.weiter(); setBlitz(w === 1 ? 'richtig' : 'weiter');
    blitzUhr.current = setTimeout(() => { setBlitz(null); setK(ziehen(sp)); }, 750);
  };
  const neu = useRef(); neu.current = werten;
  // Sensor: vor dem Start warten, bis das Handy an der Stirn ist, danach auf Kippen achten
  useEffect(() => {
    if (tabu || kipp !== 'an' || !['stirn', 'zaehlen', 'los'].includes(ph)) return;
    let bereit = false, ruhig = 0;
    const f = e => {
      if (e.beta == null) return; const { hoch, seite } = lage(e);
      if (Math.abs(seite) > .6) setDreh(seite > 0 ? 1 : -1);
      if (ph === 'stirn') { ruhig = Math.abs(hoch) < .4 && Math.abs(seite) > .75 ? ruhig || Date.now() : 0; if (ruhig && Date.now() - ruhig > 500) { ruhig = 0; setPh('zaehlen'); } return; }
      if (ph !== 'los') return;
      if (Math.abs(hoch) < .4) bereit = true;
      else if (bereit && hoch < -.65) { bereit = false; neu.current(1); }
      else if (bereit && hoch > .65) { bereit = false; neu.current(0); }
    };
    addEventListener('deviceorientation', f); return () => removeEventListener('deviceorientation', f);
  }, [ph, kipp]);
  const start = async () => {
    setZ(3); setRest(opt.zeit); setListe([]); setBlitz(null);
    if (tabu) return setPh('zaehlen');
    let an = kipp === 'an';
    if (!an && kipp !== 'aus' && !window.claude) { setKipp('…'); an = await kippenAn(); kippErlaubt = an; setKipp(an ? 'an' : 'aus'); }
    setPh(an ? 'stirn' : 'zaehlen');
  };
  const summe = liste.reduce((s, x) => s + x[1], 0);
  const abschluss = () => {
    const alle = { ...pkt, [p.id]: summe }, da = reihe.filter(x => x.id in alle);
    let w, zeilen;
    if (teams) { const t = {}; da.forEach(x => t[teams[x.id]] = (t[teams[x.id]] || 0) + alle[x.id]); const m = Math.max(...Object.values(t)); w = da.filter(x => t[teams[x.id]] === m);
      zeilen = Object.entries(t).sort((a, b) => b[1] - a[1]).map(([n, v]) => [`Team ${+n + 1}`, v]); }
    else { const m = Math.max(...da.map(x => alle[x.id])); w = da.filter(x => alle[x.id] === m); zeilen = da.map(x => [x.name, alle[x.id]]).sort((a, b) => b[1] - a[1]); }
    const gleich = w.length === da.length && da.length > 1;
    ende({ titel: gleich ? 'Gleichstand!' : `${teams ? 'Team ' + (teams[w[0].id] + 1) : namen(w)} gewinnt!`, text: '', sieger: gleich ? [] : w, verlierer: gleich ? [] : ohne(da, w), extra: html`<ol class="grid gap-1 text-left">${zeilen.map(([n, v]) => html`<li key=${n} class="flex justify-between gap-6"><span>${n}</span><b>${v} Punkte</b></li>`)}</ol>` });
  };
  if (ph === 'bereit') return html`<${Seite}><${Karte} farbe=${farbe} class="flex-1"><${Bild} p=${p} s=${110} /><${Gross}>${p.name}<//><span class="text-lg">${tabu ? 'erklärt gleich. Die anderen raten.' : 'hält das Handy quer an die Stirn. Die anderen erklären oder spielen vor.'}</span>
      ${!tabu && html`<div class="w-full grid gap-2 text-left border-t border-kante pt-4"><p class="flex items-center gap-3"><${Icon} n="ArrowDown" s=${22} /><span><b>Nach unten nicken:</b> richtig</span></p><p class="flex items-center gap-3"><${Icon} n="ArrowUp" s=${22} /><span><b>Nach oben kippen:</b> überspringen</span></p></div>`}<//>
    ${!tabu && html`<div class="grid grid-cols-2 gap-3"><${Knopf} klein=${true} leer=${true} onClick=${() => Signal.richtig()}>Test: richtig<//><${Knopf} klein=${true} leer=${true} onClick=${() => Signal.weiter()}>Test: skip<//></div>
      ${kipp === 'aus' ? html`<p class="text-center text-matt">Kippen geht hier nicht. Tippt auf die Flächen unten im Bild. <button class="underline min-h-11" onClick=${() => setKipp('')}>Nochmal versuchen</button></p>` : window.claude && kipp !== 'an' ? html`<${Knopf} leer=${true} icon="Smartphone" onClick=${async () => { setKipp('…'); const ok = await kippenAn(); kippErlaubt = ok; setKipp(ok ? 'an' : 'aus'); }}>Kippen einschalten<//>` : ''}`}
    <${Knopf} farbe=${farbe} icon="Play" disabled=${kipp === '…'} onClick=${start}>Los geht’s<//><//>`;
  if (ph === 'stirn') return html`<${Quer} dreh=${dreh}><div class="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8"><${Icon} n="Smartphone" s=${72} w=${1.5} style=${{ transform: 'rotate(90deg)' }} /><p class="font-bold text-3xl">Quer an die Stirn halten</p><p class="text-matt text-lg">Es geht los, sobald das Handy ruhig ist.</p><button class="min-h-11 text-matt underline" onClick=${() => setPh('zaehlen')}>Sofort starten</button></div><//>`;
  if (ph === 'zaehlen') { const zahl = html`<div key=${z} class="plopp font-bold text-8xl" style=${{ color: farbe[0] }}>${z || 'Los!'}</div>`;
    return tabu ? html`<${Seite} class="items-center justify-center">${zahl}<//>` : html`<${Quer} dreh=${dreh}><div class="flex-1 grid place-items-center">${zahl}</div><//>`; }
  if (ph === 'los' && !tabu) { const tasten = kipp !== 'an';
    if (blitz) return html`<${Quer} dreh=${dreh} grund=${blitz === 'richtig' ? '#58c98a' : '#c93d4d'}><div role="status" class="flex-1 flex flex-col items-center justify-center gap-2 font-bold text-6xl" style=${{ color: blitz === 'richtig' ? DUNKEL : '#fff' }}><${Icon} n=${blitz === 'richtig' ? 'Check' : 'SkipForward'} s=${110} w=${2.5} />${blitz === 'richtig' ? 'Richtig!' : 'Übersprungen'}</div><//>`;
    return html`<${Quer} dreh=${dreh}><div class="flex justify-between items-center px-10 pt-5 text-2xl font-bold tabular-nums"><span class="text-matt">${summe} richtig</span><span>${rest}</span></div>
      <div class="flex-1 min-h-0 grid place-items-center px-8 pb-4 text-center"><span key=${k.t[0]} lang="de" class="font-bold leading-[1.1] text-balance max-w-full" style=${{ fontSize: querSchrift(k.t[0], tasten) }}>${k.t[0]}</span></div>
      ${tasten && html`<div class="grid grid-cols-2 h-[32%]"><button onClick=${() => werten(0)} class="flex items-center justify-center gap-3 text-2xl font-bold bg-[#c93d4d] text-white"><${Icon} n="SkipForward" s=${32} />Überspringen</button><button onClick=${() => werten(1)} class="flex items-center justify-center gap-3 text-2xl font-bold bg-[#58c98a] text-[#17120f]"><${Icon} n="Check" s=${32} />Richtig</button></div>`}<//>`; }
  if (ph === 'los') return html`<${Seite} class="gap-4"><div class="flex justify-between items-end"><span class="text-lg text-matt">Punkte: <b class="text-hell">${summe}</b></span><span class="font-bold text-4xl tabular-nums">${rest}</span></div>
    <${Karte} key=${k.t[0]} farbe=${farbe} class="flex-1"><${Gross}>${k.t[0]}<//><div class="w-full h-px bg-kante"></div><span class="font-bold">Diese Wörter sind tabu</span>${k.t.slice(1).map(x => html`<span key=${x} class="text-2xl font-medium">${x}</span>`)}<//>
    <div class="grid grid-cols-2 gap-3"><${Knopf} leer=${true} onClick=${() => werten(-1)}>Tabu-Fehler<//><${Knopf} farbe=${['#58c98a']} icon="Check" onClick=${() => werten(1)}>Richtig<//></div>
    <button class="min-h-11 text-matt underline" onClick=${() => werten(0)}>Passen (0 Punkte)</button><//>`;
  return html`<${Seite}><${Titel}>${p.name}: ${summe} ${Math.abs(summe) === 1 ? 'Punkt' : 'Punkte'}<//>
    <ul class="flex-1 grid content-start gap-2">${liste.map(([w, v], j) => html`<li key=${j}><button class="w-full flex items-center gap-3 rounded-xl bg-karte px-4 min-h-12 text-left" onClick=${() => setListe(liste.map((x, m) => m === j ? [w, v === 1 ? 0 : 1] : x))}><${Icon} n=${v === 1 ? 'Check' : v === 0 ? 'Minus' : 'Ban'} s=${20} /><span class="flex-1">${w}</span><b>${v > 0 ? '+1' : v}</b></button></li>`)}${!liste.length && html`<li class="text-matt">Kein Begriff geschafft.</li>`}</ul>
    ${liste.length > 0 && html`<p class="text-matt text-sm">Falsch gewertet? Tippe auf den Begriff.</p>`}
    ${i + 1 < reihe.length && html`<${Knopf} farbe=${farbe} icon="ArrowRight" onClick=${() => { setPkt({ ...pkt, [p.id]: summe }); setI(i + 1); setPh('bereit'); }}>Weiter mit ${reihe[i + 1].name}<//>`}
    <${Knopf} leer=${i + 1 < reihe.length} farbe=${farbe} icon="Trophy" onClick=${abschluss}>Endstand zeigen<//><//>`;
}
const Stirnraten = p => html`<${Zeitspiel} ...${p} />`;
const Tabu = p => html`<${Zeitspiel} ...${p} tabu=${true} />`;

// 4 ---------- Wer ist der Lügner ----------
function ZahlEingeben({ players, farbe, frage, fertig }) {
  const [i, setI] = useState(0), [ges, setGes] = useState(false), [z, setZ] = useState(''), [alle, setAlle] = useState({});
  const p = players[i], gut = ges && /\d/.test(z);
  const weiter = e => { e.preventDefault(); if (!gut) return; Ton.tipp(); document.activeElement && document.activeElement.blur(); const n = { ...alle, [p.id]: z.trim() }; setAlle(n); setZ(''); setGes(false); i + 1 < players.length ? setI(i + 1) : fertig(n); };
  return html`<form key=${i} onSubmit=${weiter} class="rein flex flex-1 flex-col gap-4">
    <div class="flex items-center gap-4"><${Bild} p=${p} s=${56} /><div><p class="text-matt">Gib das Handy an (${i + 1}/${players.length})</p><${Titel}>${p.name}<//></div></div>
    <${Halten} farbe=${farbe} onGesehen=${() => setGes(true)}><span class="text-matt">Deine Frage</span><span class="font-bold text-2xl leading-snug text-balance">${frage(p)}</span><//>
    <label class="flex flex-col gap-2 font-medium">Deine Zahl<input id="zahl" inputmode="decimal" autocomplete="off" maxlength="9" disabled=${!ges} value=${z} placeholder=${ges ? 'Zahl eintippen' : 'Erst die Frage anschauen'} onInput=${e => setZ(e.target.value.replace(/[^\d.,]/g, ''))} class="w-full min-h-14 rounded-2xl bg-karte border border-kante px-4 text-xl text-center font-bold placeholder:font-normal placeholder:text-base placeholder:text-matt disabled:opacity-60" /></label>
    <${Knopf} type="submit" farbe=${farbe} disabled=${!gut}>${i + 1 < players.length ? 'Verdeckt weitergeben' : 'Antworten zeigen'}<//>
  </form>`;
}
function Luegner({ players, farbe, ende, nochmal }) {
  const { ziehen } = useApp();
  const [r] = useState(() => ({ k: ziehen('luegner'), l: players[zufall(players.length)] }));
  const [ph, setPh] = useState('eingabe'), [zahlen, setZahlen] = useState({});
  const rest = ohne(players, [r.l]);
  const liste = html`<ul class="grid gap-2">${players.map(p => html`<li key=${p.id} class="flex items-center gap-3 rounded-2xl bg-karte p-3"><${Bild} p=${p} s=${42} /><span class="flex-1 min-w-0 truncate font-medium">${p.name}</span><b class="text-2xl tabular-nums">${zahlen[p.id]}</b></li>`)}</ul>`;
  if (ph === 'eingabe') return html`<${ZahlEingeben} players=${players} farbe=${farbe} frage=${p => p === r.l ? r.k.t[1] : r.k.t[0]} fertig=${z => { setZahlen(z); setPh('antworten'); scrollTo(0, 0); }} />`;
  if (ph === 'antworten') return html`<${Seite}><div><p class="text-matt mb-1">Die richtige Frage</p><${Titel}>${r.k.t[0]}<//></div>${liste}
    <p class="text-matt text-center">Diskutiert: Wer hatte eine andere Frage?</p>
    <div class="mt-auto"><${Knopf} farbe=${farbe} icon="Eye" onClick=${() => { Ton.trommel(); setPh('auf'); scrollTo(0, 0); }}>Lügner aufdecken<//></div><//>`;
  return html`<${Enthuellung} titel="Der Lügner war" leute=${[r.l]} einer="Lügner" farbe=${farbe} nochmal=${nochmal}
    text=${html`Zahl: <b>${zahlen[r.l.id]}</b><br /><span class="text-matt">Frage:</span> ${r.k.t[1]}`}
    gruppe=${() => ende({ titel: 'Die Gruppe gewinnt!', text: '', sieger: rest, verlierer: [r.l] })} allein=${() => ende({ titel: 'Der Lügner gewinnt!', text: '', sieger: [r.l], verlierer: rest })} />`;
}

// 5 + 12 ---------- Fake oder Fakt, Dilemma: jeder tippt eine Seite ----------
function ZweiSeiten({ players, a, b, wahl, setWahl }) {
  return html`<div class="grid gap-2">${players.map(p => html`<div key=${p.id} class="flex items-center gap-3 rounded-2xl bg-karte p-2 pl-3"><${Bild} p=${p} s=${42} /><span class="flex-1 min-w-0 truncate font-bold">${p.name}</span>
    ${[a, b].map((x, i) => html`<button key=${i} aria-pressed=${wahl[p.id] === i} onClick=${() => { Ton.tipp(); setWahl({ ...wahl, [p.id]: i }); }} class="druck min-h-12 min-w-19 px-3 rounded-xl font-bold" style=${wahl[p.id] === i ? { background: x[1], color: DUNKEL } : { background: 'var(--color-kante)' }}>${x[0]}</button>`)}</div>`)}</div>`;
}
function FakeFakt({ players, farbe, ende }) {
  const { ziehen } = useApp();
  const [k] = useState(() => ziehen('fake')), [w, setW] = useState({});
  return html`<${Seite}><${Karte} farbe=${farbe} class="min-h-36"><span class="font-bold text-2xl leading-snug text-balance">${k.t[0]}</span><//>
    <${ZweiSeiten} players=${players} a=${['Fake', '#f08a8a']} b=${['Fakt', '#6fd09a']} wahl=${w} setWahl=${setW} />
    <${Knopf} farbe=${farbe} icon="Eye" disabled=${players.some(p => !(p.id in w))} onClick=${() => { const r = k.x === 'R' ? 1 : 0, s = players.filter(p => w[p.id] === r); Ton.trommel(); ende({ titel: r ? 'Das ist ein Fakt!' : 'Das ist Fake!', text: k.t[1], sieger: s, verlierer: ohne(players, s) }); }}>Auflösen<//><//>`;
}
function Dilemma({ players, farbe, ende }) {
  const { ziehen } = useApp();
  const [k] = useState(() => ziehen('dilemma')), [w, setW] = useState({});
  return html`<${Seite}><div class="grid gap-3">${[0, 1].map(i => html`<${Karte} key=${i} class="min-h-28"><span class="font-bold text-xl leading-snug text-balance">${i ? 'B' : 'A'}: ${k.t[i]}</span><//>`)}</div>
    <p class="text-matt">Jeder entscheidet sich. Die Minderheit verliert.</p>
    <${ZweiSeiten} players=${players} a=${['A', farbe[0]]} b=${['B', '#fff']} wahl=${w} setWahl=${setW} />
    <${Knopf} farbe=${farbe} icon="Eye" disabled=${players.some(p => !(p.id in w))} onClick=${() => {
      const A = players.filter(p => w[p.id] === 0), B = ohne(players, A), gleich = A.length === B.length, m = A.length > B.length ? A : B, v = m === A ? B : A;
      Ton.trommel(); ende({ titel: gleich ? 'Unentschieden!' : !v.length ? 'Alle einig!' : `Mehrheit für ${m === A ? 'A' : 'B'}`, text: gleich ? 'Beide Seiten sind gleich groß.' : k.t[m === A ? 0 : 1], sieger: gleich || !v.length ? [] : m, verlierer: gleich ? [] : v, extra: html`<p>A: ${namen(A) || 'niemand'}<br />B: ${namen(B) || 'niemand'}</p>` });
    }}>Auswerten<//><//>`;
}

// 6 ---------- Wer würde eher ----------
function Eher({ players, farbe, ende }) {
  const { ziehen } = useApp();
  const [k] = useState(() => ziehen('eher'));
  return html`<div class="flex flex-1 flex-col gap-5"><${Karte} farbe=${farbe} class="min-h-44"><span class="font-bold text-lg">Wer würde eher</span><span class="font-bold text-2xl leading-snug text-balance">${k.t[0]}</span><//>
    <${Abstimmung} waehler=${players} kandidaten=${players} selbst=${true} frage="Tippt auf ein Bild" farbe=${farbe} fertig=${m => {
      const s = spitze(m), g = players.filter(p => s.ids.includes(p.id)), treffer = players.filter(p => s.ids.includes(m[p.id]));
      const klar = s.ids.length === 1;
      ende({ titel: klar ? `${g[0].name}!` : 'Gleichstand!', text: klar ? `${s.z[g[0].id]} von ${players.length} Stimmen. Wer mit der Mehrheit getippt hat, gewinnt.` : `${namen(g)} liegen gleichauf.`, bild: klar ? g[0] : null, sieger: klar ? treffer : [], verlierer: klar ? g : [], beides: true });
    }} /></div>`;
}

// 7 ---------- Nenne drei! ----------
function NenneDrei({ players, farbe, opt, ende, mem }) {
  const { ziehen } = useApp();
  const [i, setI] = useState(() => { const s = (mem.current.start || 0) % players.length; mem.current.start = s + 1; return s; });
  const [k, setK] = useState(() => ziehen('nenne')), [ph, setPh] = useState('lesen'), [pkt, setPkt] = useState({});
  const p = players[i], hat = x => pkt[x.id] || 0;
  const [rest, setRest] = useUhr(opt.zeit, ph === 'los', () => { Ton.falsch(); vibriere(400); setPh('um'); });
  const schluss = n => { const w = x => n[x.id] || 0, m = Math.max(...players.map(w)), t = Math.min(...players.map(w)), s = players.filter(x => w(x) === m);
    ende(m === t ? { titel: 'Gleichstand!', text: '', sieger: [], verlierer: [] } : { titel: `${namen(s)} ${s.length > 1 ? 'gewinnen' : 'gewinnt'}!`, text: '', sieger: s, verlierer: players.filter(x => w(x) === t), extra: html`<ol class="grid gap-1 text-left">${[...players].sort((a, b) => w(b) - w(a)).map(x => html`<li key=${x.id} class="flex justify-between gap-8"><span>${x.name}</span><b>${w(x)}</b></li>`)}</ol>` }); };
  const werten = ok => { const n = ok ? { ...pkt, [p.id]: hat(p) + 1 } : pkt; ok ? Ton.richtig() : Ton.tipp(); if (ok && n[p.id] >= opt.punkte) return schluss(n);
    setPkt(n); setI((i + 1) % players.length); setK(ziehen('nenne')); setRest(opt.zeit); setPh('lesen'); };
  return html`<${Seite} key=${k.t[0]}><div class="flex items-center gap-4"><${Bild} p=${p} s=${56} /><div class="flex-1 min-w-0"><p class="text-matt">${hat(p)} von ${opt.punkte} Punkten</p><${Titel}>${p.name} ist dran<//></div></div>
    <${Karte} class="flex-1"><span class="text-lg text-matt">Nenne drei</span><${Gross}>${k.t[0]}<//>${ph !== 'lesen' && html`<span key=${rest} class="plopp font-bold text-7xl tabular-nums">${ph === 'um' ? 'Stopp!' : rest}</span>`}<//>
    ${ph === 'lesen' ? html`<p class="text-matt text-center">Lest es laut vor und startet dann die Zeit.</p><${Knopf} farbe=${farbe} icon="Play" onClick=${() => setPh('los')}>Zeit starten<//><button class="min-h-11 text-matt underline" onClick=${() => schluss(pkt)}>Spiel auswerten</button>`
      : html`<div class="grid grid-cols-2 gap-3"><${Knopf} leer=${true} onClick=${() => werten(false)}>Leider nein<//><${Knopf} farbe=${farbe} icon="Check" onClick=${() => werten(true)}>Geschafft<//></div>`}<//>`;
}

// 8 ---------- Zeitbombe ----------
function Bombe({ players, farbe, ende }) {
  const { ziehen } = useApp();
  const [k, setK] = useState(() => ziehen('bombe')), [ph, setPh] = useState('bereit');
  useEffect(() => {
    if (ph !== 'tickt') return;
    const ende = Date.now() + 12000 + Math.random() * 38000; let t, hoch = false;
    const tick = () => { if (Date.now() >= ende) { Ton.knall(); setPh('bumm'); return; } Ton.tick(hoch = !hoch); t = setTimeout(tick, 420); };
    tick(); return () => clearTimeout(t);
  }, [ph]);
  if (ph === 'bumm') return html`<${Seite}><div class="boom grid place-items-center" style=${{ color: farbe[0] }}><${Icon} n="Bomb" s=${120} /></div><${Titel} class="text-center">BUMM! Wer hatte das Handy?<//><${Wahl} players=${players} onWahl=${p => ende({ titel: `${p.name} ist explodiert!`, text: 'Alle anderen haben überlebt.', sieger: ohne(players, [p]), verlierer: [p], bild: p })} /><//>`;
  return html`<${Seite}><${Karte} farbe=${farbe} class="flex-1"><div class=${ph === 'tickt' ? 'wackel' : ''}><${Icon} n="Bomb" s=${110} /></div><span class="font-bold text-lg">Thema</span><${Gross}>${k.t[0]}<//><//>
    ${ph === 'tickt' ? html`<p class="text-xl text-center font-bold pb-6">Wort sagen und schnell weitergeben!</p>` : html`<${Knopf} leer=${true} icon="Shuffle" onClick=${() => setK(ziehen('bombe'))}>Anderes Thema<//><${Knopf} farbe=${farbe} icon="Flame" onClick=${() => setPh('tickt')}>Bombe zünden<//>`}<//>`;
}

// 10 ---------- Wahrheit oder Pflicht ----------
function WoP({ players, farbe, ende, mem }) {
  const { ziehen } = useApp();
  const [ziel] = useState(() => { let l = players.filter(p => p.id !== mem.current.zuletzt); if (!l.length) l = players; const p = l[zufall(l.length)]; mem.current.zuletzt = p.id; return p; });
  const [z, setZ] = useState(players[0]), [da, setDa] = useState(false), [k, setK] = useState(null);
  useEffect(() => { let n = 0, t; const f = () => { if (n++ < 14) { setZ(players[n % players.length]); Ton.tick(); t = setTimeout(f, 60 + n * 14); } else { setZ(ziel); setDa(true); Ton.richtig(); } }; f(); return () => clearTimeout(t); }, []);
  if (!k) return html`<${Seite}><${Karte} farbe=${farbe} class="flex-1"><${Bild} p=${z} s=${190} /><${Gross}>${z.name}<//><//>
    <div class="grid grid-cols-2 gap-3"><${Knopf} disabled=${!da} class="min-h-24 text-xl" farbe=${farbe} onClick=${() => setK(ziehen('wop', 'w'))}>Wahrheit<//><${Knopf} disabled=${!da} class="min-h-24 text-xl" farbe=${farbe} onClick=${() => setK(ziehen('wop', 'p'))}>Pflicht<//></div><//>`;
  return html`<${Seite}><div class="flex items-center gap-3"><${Bild} p=${ziel} s=${64} /><${Titel}>${ziel.name}<//></div>
    <${Karte} key=${k.t[0]} class="flex-1"><span class="font-bold text-lg">${k.x === 'w' ? 'Wahrheit' : 'Pflicht'}</span><span class="font-bold text-2xl leading-snug text-balance">${k.t[0]}</span><//>
    <button class="min-h-11 text-matt underline" onClick=${() => setK(ziehen('wop', k.x))}>Passt nicht, andere Karte</button>
    <div class="grid grid-cols-2 gap-3"><${Knopf} leer=${true} onClick=${() => ende({ titel: 'Gekniffen!', text: 'Passen ist immer erlaubt.', sieger: [], verlierer: [ziel], bild: ziel })}>Gekniffen<//><${Knopf} farbe=${farbe} icon="Check" onClick=${() => ende({ titel: 'Geschafft!', text: `Stark, ${ziel.name}.`, sieger: [ziel], verlierer: [], bild: ziel })}>Geschafft<//></div><//>`;
}

// 11 ---------- Ich hab noch nie ----------
function Nie({ players, farbe, opt, ende }) {
  const { ziehen } = useApp();
  const [k, setK] = useState(() => ziehen('nie')), [f, setF] = useState(() => Object.fromEntries(players.map(p => [p.id, opt.finger]))), [hab, setHab] = useState([]);
  const stand = () => { const n = { ...f }; hab.forEach(i => n[i]--); return n; };
  const schluss = n => { const m = Math.max(...Object.values(n)), t = Math.min(...Object.values(n)), s = players.filter(p => n[p.id] === m); const gleich = m === t;
    ende({ titel: gleich ? 'Alle gleich brav!' : `${namen(s)} ${s.length > 1 ? 'haben' : 'hat'} am wenigsten erlebt!`, text: 'Die meisten Finger gewinnen.', sieger: gleich ? [] : s, verlierer: gleich ? [] : players.filter(p => n[p.id] === t), extra: html`<p>${players.map(p => `${p.name}: ${n[p.id]}`).join(' · ')}</p>` }); };
  return html`<${Seite}><${Karte} key=${k.t[0]} farbe=${farbe} class="min-h-36"><span class="font-bold text-lg">Ich hab noch nie</span><span class="font-bold text-2xl leading-snug text-balance">${k.t[0]}</span><//>
    <p class="text-matt">Wer es schon gemacht hat, tippt auf sein Bild und verliert einen Finger.</p>
    <div class="grid grid-cols-3 gap-3">${players.map(p => { const an = hab.includes(p.id); return html`<button key=${p.id} aria-pressed=${an} onClick=${() => { Ton.tipp(); setHab(an ? hab.filter(i => i !== p.id) : [...hab, p.id]); }} class="druck flex flex-col items-center gap-1 rounded-2xl p-3" style=${an ? { ...verlauf(farbe), color: DUNKEL } : { background: 'var(--color-karte)' }}><${Bild} p=${p} s=${52} /><b class="max-w-full truncate">${p.name}</b><span class="flex items-center gap-1"><${Icon} n="Hand" s=${18} />${f[p.id] - (an ? 1 : 0)}</span></button>`; })}</div>
    <div class="mt-auto grid gap-3"><${Knopf} farbe=${farbe} icon="ArrowRight" onClick=${() => { const n = stand(); if (Object.values(n).some(x => x <= 0)) return schluss(n); setF(n); setHab([]); setK(ziehen('nie')); }}>Nächste Aussage<//><button class="min-h-11 text-matt underline" onClick=${() => schluss(stand())}>Runde beenden</button></div><//>`;
}

// ---------- Liste ----------
const zeitOpt = def => ({ id: 'zeit', label: 'Diskussion', def, w: [[1, '1 Min'], [2, '2 Min'], [3, '3 Min'], [5, '5 Min']] });
const jaNein = (id, label, def = true) => ({ id, label, def, w: [[true, 'An'], [false, 'Aus']] });
const SPIELE = [
  { id: 'impostor', name: 'Impostor', icon: 'VenetianMask', min: 3, ton: '#ff6b5e', grund: '#561046', farbe: AKZENT, C: Impostor, kurz: 'Wer kennt das Wort nicht?', regel: 'Alle sehen dasselbe Wort, nur der Impostor nicht. Jeder sagt reihum etwas Passendes. Dann entscheidet ihr, wer es ist.',
    opt: [{ id: 'anzahl', label: 'Impostor', def: 1, w: [[1, '1'], [2, '2'], [3, '3']] }, { id: 'modus', label: 'Impostor sieht', def: 'leer', w: [['leer', 'Nichts'], ['aehnlich', 'Ähnliches Wort']] }, jaNein('tipp', 'Kategorie als Tipp')] },
  { id: 'werwolf', name: 'Werwölfe', icon: 'Moon', min: 5, max: 20, ton: '#7fa6ff', grund: '#1f2478', farbe: AKZENT, C: Werwolf, kurz: 'Die App erzählt die Nacht', regel: 'Nachts wählen die Werwölfe ein Opfer, tagsüber stimmt das Dorf ab. Legt das Handy in die Mitte und macht den Ton laut.',
    opt: [jaNein('hexe', 'Hexe'), jaNein('jaeger', 'Jäger'), jaNein('amor', 'Amor', false), zeitOpt(3)], hinweis: n => n >= 5 ? `${wolfZahl(n)} ${wolfZahl(n) > 1 ? 'Werwölfe' : 'Werwolf'} bei ${n} Leuten. Ohne Ton sagt jemand die Ansagen laut an.` : '' },
  { id: 'stirn', name: 'Stirnraten', icon: 'Smartphone', min: 2, ton: '#ffd23d', grund: '#41207f', farbe: AKZENT, C: Stirnraten, teams: true, kurz: 'Handy an die Stirn', regel: 'Handy quer an die Stirn. Die anderen erklären den Begriff. Nach unten nicken heißt richtig, nach oben heißt überspringen.', opt: [{ id: 'zeit', label: 'Zeit', def: 60, w: [[45, '45 s'], [60, '60 s'], [90, '90 s']] }] },
  { id: 'luegner', name: 'Wer ist der Lügner?', icon: 'Drama', min: 3, ton: '#a6e84f', grund: '#0b4c4a', farbe: AKZENT, C: Luegner, kurz: 'Eine Zahl passt nicht', regel: 'Alle bekommen dieselbe Zahlenfrage, nur eine Person nicht. Jeder tippt geheim seine Zahl ein. Dann findet ihr heraus, wer die andere Frage hatte.' },
  { id: 'fake', name: 'Fake oder Fakt', icon: 'SearchCheck', min: 1, ton: '#3fdccf', grund: '#123f70', farbe: AKZENT, C: FakeFakt, kurz: 'Stimmt das wirklich?', regel: 'Einer liest die Behauptung vor. Alle tippen, ob sie stimmt.' },
  { id: 'eher', name: 'Wer würde eher …', icon: 'Users', min: 3, ton: '#ffa63d', grund: '#54166a', farbe: AKZENT, C: Eher, kurz: 'Tippt auf ein Gesicht', regel: 'Stimmt reihum ab, zu wem der Satz am besten passt.' },
  { id: 'nenne', name: 'Nenne drei!', icon: 'Timer', min: 2, ton: '#c79bff', grund: '#3c1c80', farbe: AKZENT, C: NenneDrei, kurz: 'Drei Dinge in 5 Sekunden', regel: 'Nenne drei Dinge zum Thema, bevor die Zeit um ist. Wer zuerst genug Punkte hat, gewinnt.', opt: [{ id: 'zeit', label: 'Zeit', def: 5, w: [[5, '5 s'], [7, '7 s'], [10, '10 s']] }, { id: 'punkte', label: 'Punkte', def: 3, w: [[3, '3'], [5, '5'], [10, '10']] }] },
  { id: 'bombe', name: 'Tickende Zeitbombe', icon: 'Bomb', min: 2, ton: '#ff8a3d', grund: '#64123f', farbe: AKZENT, C: Bombe, kurz: 'Wort sagen, weitergeben', regel: 'Nenne ein passendes Wort und gib das Handy schnell weiter. Keiner weiß, wann es knallt.' },
  { id: 'tabu', name: 'Tabu-Blitz', icon: 'Ban', min: 2, ton: '#4cc3ff', grund: '#1c2f86', farbe: AKZENT, C: Tabu, teams: true, kurz: 'Erklären ohne 4 Wörter', regel: 'Erkläre den Begriff, ohne die vier Tabu-Wörter zu sagen. Ein Fehler kostet einen Punkt.', opt: [{ id: 'zeit', label: 'Zeit', def: 45, w: [[30, '30 s'], [45, '45 s'], [60, '60 s']] }] },
  { id: 'wop', name: 'Wahrheit oder Pflicht', icon: 'Dices', min: 2, ton: '#ff7eb6', grund: '#5f1058', farbe: AKZENT, C: WoP, kurz: 'Der Zufall wählt dich', regel: 'Die App sucht jemanden aus. Passen ist immer erlaubt.' },
  { id: 'nie', name: 'Ich hab noch nie …', icon: 'Hand', min: 2, ton: '#5fe08f', grund: '#0c4a5a', farbe: AKZENT, C: Nie, kurz: 'Finger runter', regel: 'Wer es schon gemacht hat, verliert einen Finger. Sind alle weg, ist Schluss.', opt: [{ id: 'finger', label: 'Finger', def: 5, w: [[3, '3'], [5, '5'], [10, '10']] }] },
  { id: 'dilemma', name: 'Entweder – Oder', icon: 'Split', min: 3, ton: '#eef05a', grund: '#0f4d63', farbe: AKZENT, C: Dilemma, kurz: 'Die Minderheit verliert', regel: 'Jeder wählt A oder B. Wer in der Minderheit ist, verliert.' }
];

SPIELE.forEach(s => { s.farbe = [s.ton]; s.farbe.spiel = true; });
const GRUPPEN = [['Lügen und Enttarnen', ['impostor', 'werwolf', 'luegner', 'fake']], ['Raten und Tempo', ['stirn', 'tabu', 'bombe', 'nenne']], ['Reden und Lachen', ['wop', 'eher', 'nie', 'dilemma']]];
