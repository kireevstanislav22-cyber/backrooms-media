# mk.sh name dur l1 l2 l3red
n=$1; d=$2; F=/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf
printf '%s' "$3" > ${n}_1.txt; printf '%s' "$4" > ${n}_2.txt; printf '%s' "$5" > ${n}_3.txt
r=$(python3 -c "print(round($d*0.55,2))")
cat > ${n}_fc.txt <<EOT
[0:v]scale=1080:1920:flags=lanczos,setsar=1,fps=30,trim=duration=$d,setpts=PTS-STARTPTS,format=yuv420p,
drawtext=fontfile=$F:textfile=${n}_1.txt:fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=(w-tw)/2:y=1380:enable=between(t\,0.15\,$d),
drawtext=fontfile=$F:textfile=${n}_2.txt:fontsize=46:fontcolor=white:borderw=4:bordercolor=black:x=(w-tw)/2:y=1450:enable=between(t\,0.6\,$r),
drawtext=fontfile=$F:textfile=${n}_3.txt:fontsize=58:fontcolor=0xff3030:borderw=5:bordercolor=black:x=(w-tw)/2:y=1450:enable=between(t\,$r\,$d)[v];
[0:a]atrim=duration=$d,asetpts=PTS-STARTPTS,highpass=f=30,loudnorm=I=-14:TP=-1.5:LRA=9,alimiter=limit=0.85[a]
EOT
ffmpeg -v error -y -i $n.mp4 -filter_complex_script ${n}_fc.txt -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -maxrate 12M -bufsize 18M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out_$n.mp4
