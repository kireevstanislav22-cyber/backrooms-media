# usage: finish.sh film seed outname
set -e
D=/home/claude/lemomo-ai/lemo-opuscar/films/anomaly/out; f=$1; S=$2; O=$3
python3 /home/claude/lemomo-ai/lemo-opuscar/films/anomaly/mix.py $D/$f.events.json $D/$f.wav $S >/dev/null
M=$(ffmpeg -hide_banner -i $D/$f.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
ii=$(echo "$M" | python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'],d['input_tp'],d['input_lra'],d['input_thresh'],d['target_offset'])")
set -- $ii
ffmpeg -hide_banner -loglevel error -y -i $D/$f.mp4 -i $D/$f.wav -filter_complex "[1:a]loudnorm=I=-14:TP=-1.2:LRA=9:measured_I=$1:measured_TP=$2:measured_LRA=$3:measured_thresh=$4:offset=$5:linear=true,alimiter=limit=0.88:level=false,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart /home/claude/backrooms-media/videos/$O
ffmpeg -hide_banner -i /home/claude/backrooms-media/videos/$O -af ebur128 -f null - 2>&1 | grep "I:" | tail -1
ls -la /home/claude/backrooms-media/videos/$O
