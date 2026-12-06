# Lego anomaly shorts (Backrooms: Escape Denied)
Copy this folder to `<lemo-opuscar clone>/films/anomaly/`, `npm ci`, `sh tools/fetch.sh hdri`.
Render: `LEMO_ANGLE=swiftshader node core/render/events.mjs films/anomaly --size 1080x1920 --q film=<id> --out films/anomaly/out/<id>.events.json`
then `node core/render/video.mjs films/anomaly --fps 24 --workers 2 --size 1080x1920 --q film=<id> --out films/anomaly/out/<id>.mp4` (~22 min on 2 CPUs).
Sound + master: `sh finish.sh <id> <seed> <out.mp4>` (mix.py → loudnorm −14 LUFS → videos/).
Films: generate, birthday, lesson, chess, houses (films.js). New anomaly = new entry in films.js.
