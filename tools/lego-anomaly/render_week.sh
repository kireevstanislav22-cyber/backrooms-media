cd /home/claude/lemomo-ai/lemo-opuscar
for f in clocks doors mannequins centipede pool; do
  LEMO_ANGLE=swiftshader node core/render/events.mjs films/anomaly --size 1080x1920 --q "film=$f" --out films/anomaly/out/$f.events.json > films/anomaly/out/$f.log 2>&1
  LEMO_ANGLE=swiftshader node core/render/video.mjs films/anomaly --fps 24 --workers 2 --size 1080x1920 --q "film=$f" --out films/anomaly/out/$f.mp4 >> films/anomaly/out/$f.log 2>&1
  echo "$f done $? $(date +%T)" >> films/anomaly/out/progress.txt
done
