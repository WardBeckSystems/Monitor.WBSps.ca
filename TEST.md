# Test: Monitoring

What you listen on: an M475A per hardware output (Cue/HP first) and the Bluetooth devices.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs Monitor.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- rust: `cargo test` of `wbs-headphones`, `wbs-bluetooth` in the Audio Tap's checkout
- browser: the XTM built and opened headless, MONITORING → MONITORING pressed: at least 1 module (Cue/HP's M475A; one more per hardware output only when a Tap answers); `.dv-m498`; no part spilling out of a module, no script error; then, with the Tap shut out in the page (nothing sent), Cue/HP's MUTE pressed: it stays unlit and its name screen shows the dot alarm "NOT MUTED: TAP did not answer"
- api (when the Tap answers on :8467, GET only): `/api/headphones`, `/api/bluetooth` answer 200 JSON with the listed keys

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Start the Audio Tap (`http://localhost:8467`) and open the XTM.

1. Open MONITORING → MONITORING. There is an M475A for Cue/HP and one for each hardware output the Tap has.
2. On an M475A pick an INPUT row: it goes green while something plays; an output's OFF row (last) takes it off; the bars follow the source.
3. Turn the level wheel: the LED ring and the loudness follow. MUTE silences it; MONO folds it; CEILING −6 … −24 caps the peaks. Each key lights only once the Tap answers.
4. Stop the Tap, press MUTE: it stays unlit and the yellow name screen blinks NOT MUTED (tooltip: "NOT MUTED: TAP did not answer").
5. Plug in a sound card: its M475A appears; unplug it: it goes.
6. Settings → MONITOR OVERLOAD PROTECTION → Soft start: on, every M475A fades up from −40 dB.
7. Bluetooth: SCAN lists the devices on the blue strips; press a device's key to connect (lit) or disconnect; PAIR, TRUST and FORGET act on the selected one.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
