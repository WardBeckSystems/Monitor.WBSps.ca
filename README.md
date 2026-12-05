# Monitor.WBSps.ca

The Monitoring rack of the Ward-Beck XTM: what you listen on. The **monitoring** view in the footer's OUTPUTS drop-up.

| Module | File |
|---|---|
| M475A stereo monitor: Cue/HP headphones, then one per hardware output the Audio Tap has (speakers, loopback, any sound card plugged in later; one comes and goes with its output). INPUT on a red two-line dot-matrix screen with BACK / NEXT round the inputs, OFF among them (green while something plays, red at OFF); a bar per channel of its source (six for 5.1, folded to stereo at the output); the HEADPHONES the Tap found (Cue/HP only); a ten-turn level wheel with an LED ring; MUTE, MONO, CEILING -6 / -12 / -18 / -24 dBFS | `web/headphones-module.ts`, `web/m475a-bank.ts` |
| Bluetooth, on M498 faces: a blue dot-matrix strip per named device (name, then kind · signal · battery) with its key (lit while connected; press to connect or disconnect); BT: SCAN, RADIO, and PAIR, TRUST, FORGET for the selected device | `web/bluetooth-view.ts` |
| Settings → MONITOR OVERLOAD PROTECTION · Soft start (every M475A fades up from -40 dB) | `bindSoftStart()` in `web/headphones-module.ts` |
| The rack | `web/monitor-view.ts`, `web/monitor.css` |

```ts
import { MonitorView } from './Monitor.WBSps.ca/web';
new MonitorView(el, { links: webRouter.monitorLinks() }).build();   // + @import "Monitor.WBSps.ca/web/monitor.css"
```

The Speakers' and Cue/HP's INPUT screens step through the router's inputs (`RouterLink`, from
[WebRouter](https://github.com/WardBeckSystems/WebRouter)); on the Speakers the wheel is the router's speaker level and
MUTE silences both the router's path and the Tap's. The other outputs step through the Tap's buses (Cue/HP, Speakers,
To Tap, Meter, Test point). The XTM stands the two IFBs from [COMS.WBSps.ca](https://github.com/WardBeckSystems/COMS.WBSps.ca)
in this rack too, after the M475As.

The Audio Tap does the work: `/api/headphones` (`apps/hardware`), `/api/bluetooth` (`apps/bluetooth`). Polls run only
while the rack is on screen. Rest the pointer on any control for its API call. The INPUT ring is the XTM's
`src/views/xtm/lib/dot-step.ts`; theme rules live in the XTM's `css/themes/`.

Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved.
