/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The Monitoring rack (user, 2026-12-03: after Loudness, before Routing): what you listen on.
 *
 *   M475A × n   the Cue/HP headphones' M475A, then one for every hardware output the TAP has
 *               (the Speakers, the loopback card, any sound card plugged in later): M475aBank
 *   Bluetooth   the devices around the TAP and the radio's keys: BluetoothView
 *
 * The Speakers' and the Cue/HP's INPUT keys are the router's inputs: the host hands their `RouterLink`s
 * in (WebRouter.monitorLinks()).
 */

import { M475aBank } from './m475a-bank';
import { BluetoothView } from './bluetooth-view';
import type { RouterLink } from './headphones-module';

export interface MonitorOptions {
  daemonUrl?: string;
  links?: { speakers?: RouterLink; cue?: RouterLink };
}

export class MonitorView {
  constructor(private el: HTMLElement, private opts: MonitorOptions = {}) {}

  build(): this {
    this.el.innerHTML = `<div class="wbs-bay mon-bay"><i class="mon-end" hidden></i></div>`;
    const bay = this.el.querySelector<HTMLElement>('.mon-bay')!;
    const end = bay.querySelector<HTMLElement>('.mon-end')!;
    new M475aBank(bay, end, (this.opts.daemonUrl ?? 'http://localhost:8467').replace(/\/$/, ''), this.opts.links ?? {}).mount();
    new BluetoothView(bay).build();
    return this;
  }
}
