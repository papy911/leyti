#!/usr/bin/env bash
# Script d'encodage HLS adaptatif (4K60 -> 480p30) + fallback MP4 1080p60 + posters WebP & LQIP pour LEYTI
# Usage : ./scripts/encode-hls.sh <master_video> <id_sortie: v1|v2>
set -euo pipefail

SRC="${1:?Chemin de la vidéo master requis}"
ID="${2:?Identifiant (ex: v1 ou v2) requis}"
OUT="assets/video/${ID}"
IMG_OUT="assets/img"

mkdir -p "${OUT}/2160p60" "${OUT}/1440p60" "${OUT}/1080p60" "${OUT}/720p60" "${OUT}/480p30" "${IMG_OUT}"

# 1. Posters WebP (1920x1080 <= 150 Ko) et LQIP (<= 5 Ko)
ffmpeg -y -ss 1.5 -i "$SRC" -frames:v 1 -vf "scale=1920:1080:flags=lanczos" -c:v libwebp -q:v 80 "${IMG_OUT}/${ID}-poster.webp"
ffmpeg -y -ss 1.5 -i "$SRC" -frames:v 1 -vf "scale=48:27,gblur=sigma=2" -c:v libwebp -q:v 50 "${IMG_OUT}/${ID}-lqip.webp"

# 2. Fallback MP4 progressif 1080p60
ffmpeg -y -i "$SRC" -vf "scale=1920:1080:flags=lanczos,fps=60,format=yuv420p" \
  -c:v libx264 -profile:v high -preset medium -b:v 8M -maxrate 9M -bufsize 16M \
  -g 120 -keyint_min 120 -sc_threshold 0 -c:a aac -b:a 160k -ac 2 \
  -movflags +faststart "${OUT}/leyti-${ID}-1080p60.mp4"

# 3. Renditions HLS (segments fMP4 de 4 s, BT.709 SDR)
encode_hls() {
  local name="$1" w="$2" h="$3" fps="$4" codec="$5" br="$6" mr="$7" bs="$8"
  local g=$((fps * 2))
  local vcodec_args=()
  if [[ "$codec" == "hevc" ]]; then
    vcodec_args=(-c:v libx265 -tag:v hvc1 -preset medium -pix_fmt yuv420p10le)
  else
    vcodec_args=(-c:v libx264 -profile:v high -preset medium -pix_fmt yuv420p)
  fi
  ffmpeg -y -i "$SRC" \
    -vf "scale=${w}:${h}:flags=lanczos,fps=${fps},colorspace=bt709:iall=bt601-6-625:fast=1" \
    "${vcodec_args[@]}" -b:v "$br" -maxrate "$mr" -bufsize "$bs" \
    -g "$g" -keyint_min "$g" -sc_threshold 0 -c:a aac -b:a 160k -ac 2 \
    -f hls -hls_time 4 -hls_playlist_type vod -hls_segment_type fmp4 \
    -hls_fmp4_init_filename "init.mp4" \
    -hls_segment_filename "${OUT}/${name}/seg_%05d.m4s" \
    "${OUT}/${name}/index.m3u8"
}

encode_hls "2160p60" 3840 2160 60 hevc 18M 22M 36M
encode_hls "1440p60" 2560 1440 60 hevc 10M 12M 20M
encode_hls "1080p60" 1920 1080 60 h264 8M  9M  16M
encode_hls "720p60"  1280 720  60 h264 4M  4.5M 8M
encode_hls "480p30"  854  480  30 h264 1500k 1800k 3M

# 4. Playlist maîtresse HLS
cat > "${OUT}/master.m3u8" <<'EOF'
#EXTM3U
#EXT-X-VERSION:7
#EXT-X-STREAM-INF:BANDWIDTH=20000000,RESOLUTION=3840x2160,FRAME-RATE=60.000,CODECS="hvc1.2.4.L153.B0,mp4a.40.2"
2160p60/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=11000000,RESOLUTION=2560x1440,FRAME-RATE=60.000,CODECS="hvc1.2.4.L150.B0,mp4a.40.2"
1440p60/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=8200000,RESOLUTION=1920x1080,FRAME-RATE=60.000,CODECS="avc1.64002a,mp4a.40.2"
1080p60/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=4200000,RESOLUTION=1280x720,FRAME-RATE=60.000,CODECS="avc1.640020,mp4a.40.2"
720p60/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1700000,RESOLUTION=854x480,FRAME-RATE=30.000,CODECS="avc1.64001f,mp4a.40.2"
480p30/index.m3u8
EOF
echo "HLS prêt dans ${OUT}/master.m3u8"
