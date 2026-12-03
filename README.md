# Monitor.WBSps.ca

The Monitoring rack of the Ward-Beck XTM: what you listen on. Between Loudness and Routing in The Rack.

| Module | File |
|---|---|
| M475A stereo monitor: Cue/HP headphones, then one per hardware output the Audio Tap has (speakers, loopback, any sound card plugged in later): INPUT keys, level wheel, MUTE, MONO, CEILING | `web/headphones-module.ts`, `web/m475a-bank.ts` |
| Bluetooth: the devices around the Tap (connect, pair, trust, forget) and the radio's keys | `web/bluetooth-view.ts` |
| The rack | `web/monitor-view.ts`, `web/monitor.css` |

```ts
import { MonitorView } from './Monitor.WBSps.ca/web';
new MonitorView(el, { links: webRouter.monitorLinks() }).build();   // + @import "Monitor.WBSps.ca/web/monitor.css"
```

The Speakers' and Cue/HP's INPUT keys are the router's inputs (`RouterLink`, from
[WebRouter](https://github.com/WardBeckSystems/WebRouter)). The Audio Tap does the work: `/api/headphones`, `/api/bluetooth`.
Theme rules live in the XTM's `css/themes/`.

Copyright (c) 2026 Ward-Beck Systems (Ward-Beck.com - Ward-Beck.ca). All rights reserved.
