# mkhz.sh in.mp4 out.mp4 dur seed "line1" "line2" "line3red"
set -e
IN=$1; OUT=$2; d=$3; S=$4; F=/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf
n=$(basename $OUT .mp4); printf '%s' "$5" > ${n}_1.txt; printf '%s' "$6" > ${n}_2.txt; printf '%s' "$7" > ${n}_3.txt
src=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $IN); k=$(python3 -c "print($d/$src)"); r=$(python3 -c "print(round($d*0.55,2))")
python3 /home/claude/backrooms-media/tools/horror/clean_snd.py $d ${n}.wav $S
ffmpeg -v error -y -i $IN -i ${n}.wav -filter_complex "[0:v]setpts=PTS*$k,scale=1080:1920:flags=lanczos,setsar=1,fps=30,trim=duration=$d,format=yuv420p,
drawtext=fontfile=$F:textfile=${n}_1.txt:fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=(w-tw)/2:y=1380:enable=between(t\,0.15\,$d),
drawtext=fontfile=$F:textfile=${n}_2.txt:fontsize=46:fontcolor=white:borderw=4:bordercolor=black:x=(w-tw)/2:y=1450:enable=between(t\,0.5\,$r),
drawtext=fontfile=$F:textfile=${n}_3.txt:fontsize=58:fontcolor=0xff3030:borderw=5:bordercolor=black:x=(w-tw)/2:y=1450:enable=between(t\,$r\,$d)[v];
[1:a]atrim=duration=$d,loudnorm=I=-14:TP=-1.5:LRA=9,alimiter=limit=0.85,aresample=48000[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -maxrate 12M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t $d $OUT
ls -la $OUT
