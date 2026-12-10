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
MUTE silences both the router's path and the Tap's.
MUTE, DIM, MONO, CEILING and the Tap's INPUT keys wait for the Tap: a dashed edge while the request is out, lit only from
the Tap's answer. No answer in 3 s (or a refusal) and the key stays as it was while the yellow name screen blinks the dot
alarm, e.g. NOT MUTED (the whole message, "NOT MUTED: TAP did not answer", its tooltip); with the Tap away the keys still
take a press and say so. An output's OFF is its own row, last and never lit; a lit row pressed again stays. The other outputs step through the Tap's buses (Cue/HP, Speakers,
To Tap, Meter, Test point). The XTM stands the two IFBs from [COMS.WBSps.ca](https://github.com/WardBeckSystems/COMS.WBSps.ca)
in this rack too, after the M475As.

The Audio Tap does the work: `/api/headphones` (`rust/headphones`), `/api/bluetooth` (`rust/bluetooth`). Polls run only
while the rack is on screen. Rest the pointer on any control for its API call. The INPUT ring is the XTM's
`src/views/xtm/lib/dot-step.ts`; theme rules live in the XTM's `css/themes/`.

## Layout

The face and the engine go together, one repo:

| | |
|---|---|
| `web/` | the XTM face, mounted in [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) as `Monitor.WBSps.ca/` |
| `rust/headphones/` | the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) plugin for the M475As (crate `wbs-headphones`, `/api/headphones`: headphones on Cue/HP and every hardware output's monitor, soft start, limiter, ceiling) |
| `rust/bluetooth/` | the Tap plugin for Bluetooth (crate `wbs-bluetooth`, `/api/bluetooth`) |

Both crates are mounted in the Tap as `modules/Monitor.WBSps.ca/` and built in its workspace (they plug into the Tap's
`plugin/` contract).

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
