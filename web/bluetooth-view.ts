/*! Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved. */
/**
 * Bluetooth, in the Monitoring rack after the M475As: the TAP's Bluetooth discovery (GET / POST /api/bluetooth), as M498 modules.
 *
 *   DEVICES  a strip per named device (name, then kind · signal · battery) beside its square key.
 *            The key is lit green while the device is connected; pressing it connects (trusting and
 *            pairing first) or disconnects. Clicking the strip selects the device (yellow).
 *   BT       the radio's keys: SCAN (lit while scanning, stops itself after 60 s), RADIO (power), and
 *            for the selected device PAIR, TRUST, FORGET.
 *
 * Devices with no name (BLE beacons heard as an address only) are left out.
 */

const DAEMON = 'http://localhost:8467';
const POLL_MS = 1500;

const esc = (v: unknown) =>
  String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const hueOf = (t: string) => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

/** BlueZ icon → a word and a symbol. */
const KIND: Record<string, [string, string]> = {
  'audio-headset': ['🎧', 'headset'], 'audio-headphones': ['🎧', 'headphones'], 'audio-card': ['🔊', 'speaker'],
  'audio-speakers': ['🔊', 'speaker'], 'input-keyboard': ['⌨', 'keyboard'], 'input-mouse': ['🖱', 'mouse'],
  'input-gaming': ['🎮', 'game pad'], 'input-tablet': ['✎', 'tablet'], phone: ['📱', 'phone'], computer: ['💻', 'computer'],
  'camera-video': ['📷', 'camera'], printer: ['🖨', 'printer'], 'network-wireless': ['📶', 'network'],
};
const kind = (d: any): [string, string] => KIND[d.icon] ?? (d.audio ? ['🔊', 'audio'] : ['ᛒ', d.icon ? String(d.icon).replace(/-/g, ' ') : 'device']);

export class BluetoothView {
  private timer: number | null = null;
  private d: any = null;
  private online: boolean | null = null;
  private sel = '';
  private key = '';
  private busy = new Set<string>();

  constructor(private el: HTMLElement) {}

  /** Stands its modules in `this.el`, a bay (the Monitoring rack's, after the M475As). */
  build(): this {
    this.el.classList.add('dv-cols', 'bt-bay');
    this.el.insertAdjacentHTML('beforeend', `
        <i class="wbs-spacer" aria-hidden="true"></i>
        <section class="dv-m498 bt-tools" aria-label="Bluetooth radio" id="btTools"></section>
        <section class="dv-rack" aria-label="Bluetooth devices" id="btDevices"></section>`);
    this.el.addEventListener('click', (e) => this.click(e));
    this.poll();
    this.timer = window.setInterval(() => { if (this.el.offsetParent !== null) this.poll(); }, POLL_MS);
    return this;
  }

  destroy(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }

  private poll(): void {
    fetch(`${DAEMON}/api/bluetooth`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { this.online = true; this.d = d; this.render(); })
      .catch(() => { this.online = false; this.d = null; this.render(); });
  }

  private post(body: unknown, busy = ''): void {
    if (busy) { this.busy.add(busy); this.key = ''; this.render(); }
    fetch(`${DAEMON}/api/bluetooth`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then((r) => r.json())
      .then((d) => { if (!d?.error) this.d = d; else console.warn('[Bluetooth]', d.error); })
      .catch((err) => console.warn('[Bluetooth]', err))
      .finally(() => {
        // pairing and connecting take seconds: the key stays dashed until the state comes back
        window.setTimeout(() => { this.busy.delete(busy); this.key = ''; this.poll(); }, busy ? 9000 : 0);
        this.key = '';
        this.render();
      });
  }

  private click(e: Event): void {
    const t = e.target as HTMLElement;
    const tool = t.closest<HTMLElement>('[data-bt]')?.dataset.bt;
    const d = this.d;
    if (tool && d) {
      if (tool === 'scan') this.post({ scan: !d.scanning });
      else if (tool === 'power') this.post({ power: !d.controller?.powered });
      else if (this.sel) this.post({ address: this.sel, action: tool === 'trust' && this.dev(this.sel)?.trusted ? 'untrust' : tool }, this.sel);
      if (tool === 'forget') this.sel = '';
      return;
    }
    const key = t.closest<HTMLElement>('#btDevices [data-key]')?.dataset.key;
    if (key) {
      const dev = this.dev(key);
      if (dev) this.post({ address: key, action: dev.connected ? 'disconnect' : 'connect' }, key);
      return;
    }
    const row = t.closest<HTMLElement>('[data-row]')?.dataset.row;
    if (row) { this.sel = this.sel === row ? '' : row; this.key = ''; this.render(); }
  }

  private dev(a: string): any {
    return (this.d?.devices ?? []).find((x: any) => x.address === a);
  }

  private render(): void {
    const d = this.d;
    const key = JSON.stringify([this.online, d?.available, d?.reason, d?.scanning, d?.controller, d?.devices, this.sel, [...this.busy]]);
    if (key === this.key) return;
    this.key = key;
    const devs: any[] = (d?.devices ?? []).filter((x: any) => x.named);
    if (this.sel && !devs.some((x) => x.address === this.sel)) this.sel = '';
    const empty = this.online === false ? 'The TAP is not running on this machine'
      : d && !d.available ? esc(d.reason ?? 'No Bluetooth') : d?.scanning ? 'Scanning…' : 'Press SCAN';

    // An M498 per 8 devices; more devices, more modules
    const rows = devs.map((x) => {
      const [sym, word] = kind(x);
      const sub = [word, x.rssi != null ? `${x.rssi} dBm` : '', x.battery != null ? `${x.battery}%` : ''].filter(Boolean).join(' · ');
      const cls = `${x.connected ? ' dv-live' : ''}${this.sel === x.address ? ' dv-open' : ''}${this.busy.has(x.address) ? ' bt-busy' : ''}`;
      return `<div class="dv-row${cls}" data-row="${esc(x.address)}"><span class="dv-strip" style="--dv-name-hue:${hueOf(String(x.name).slice(0, 10).toLowerCase())}${x.paired ? ';--dv-ch-hue:210' : ''}" title="${esc(x.name)} · ${esc(x.address)}${x.paired ? ' · paired' : ''}${x.trusted ? ' · trusted' : ''}">
          <span class="dv-name"><span class="bt-sym" aria-hidden="true">${sym}</span> ${esc(x.name)}</span>
          <span class="dv-sub">${esc(sub)}</span>
        </span><button type="button" class="dv-sq" data-key="${esc(x.address)}" aria-pressed="${!!x.connected}" aria-label="${x.connected ? 'Disconnect' : 'Connect'} ${esc(x.name)}"></button></div>`;
    });
    const chunks: string[][] = [];
    for (let i = 0; i < Math.max(1, rows.length); i += 8) chunks.push(rows.slice(i, i + 8));
    this.el.querySelector('#btDevices')!.innerHTML = chunks.map((c, i) => `<div class="dv-m498">
        <div class="dv-m498-top"><span>WBS</span><i class="dv-screw"></i><span>M498</span></div><div class="wbs-mod-does">ᛒ${chunks.length > 1 ? ` ${i + 1}` : ''}</div>
        <div class="dv-m498-body">${c.length ? c.join('') : `<div class="dv-empty">${empty}</div>`}</div>
        <i class="dv-screw dv-screw-bottom"></i>
      </div>`).join('');

    // The radio: M451 rows, a scribble strip (symbol + full word) beside its latching key
    const s = this.dev(this.sel);
    const on = !!d?.available;
    const tool = (id: string, sym: string, word: string, lit: boolean, enabled: boolean) =>
      `<div class="dv-row${lit ? ' dv-live' : ''}${enabled ? '' : ' bt-off'}"><span class="dv-strip"><span class="dv-name"><span class="bt-sym" aria-hidden="true">${sym}</span> ${word}</span></span><button type="button" class="dv-sq" data-bt="${id}" aria-pressed="${lit}" ${enabled ? '' : 'disabled'} aria-label="${word}"></button></div>`;
    this.el.querySelector('#btTools')!.innerHTML = `
      <div class="dv-m498-top"><span>WBS</span><i class="dv-screw"></i><span>M498</span></div><div class="wbs-mod-does">BLUETOOTH</div>
      <div class="dv-m498-body">
        ${tool('scan', '🔍', 'Scan', !!d?.scanning, on && !!d?.controller?.powered)}
        ${tool('power', '⏻', 'Radio', !!d?.controller?.powered, on)}
        ${tool('pair', '🔗', 'Pair', !!s?.paired, on && !!s)}
        ${tool('trust', '✔', 'Trust', !!s?.trusted, on && !!s)}
        ${tool('forget', '✖', 'Forget', false, on && !!s && (s.paired || s.trusted))}
      </div>
      <i class="dv-screw dv-screw-bottom"></i>`;
  }
}
