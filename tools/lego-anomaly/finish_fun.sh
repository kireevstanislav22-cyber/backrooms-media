# usage: finish_fun.sh film track.mp3 offset_sec outname   (cheerful CC0 track, no noise layers, loudnorm -14)
set -e
D=/home/claude/lemomo-ai/lemo-opuscar/films/anomaly/out; f=$1; M=/home/claude/backrooms-media/music/$2; S=$3; O=/home/claude/backrooms-media/videos/$4
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $D/$f.mp4); fo=$(python3 -c "print(round($dur-0.6,2))")
ffmpeg -hide_banner -loglevel error -y -i $D/$f.mp4 -ss $S -i $M -filter_complex "[1:a]atrim=duration=$dur,afade=t=in:d=0.15,afade=t=out:st=$fo:d=0.6,loudnorm=I=-14:TP=-1.2:LRA=9,alimiter=limit=0.88:level=false,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -preset veryfast -crf 20 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O
ffmpeg -hide_banner -i $O -af ebur128 -f null - 2>&1 | grep "I:" | tail -1; ls -la $O
