/** Chemins médias centralisés (héro vidéo adaptatif 4K/60 i/s, collections, brand). */
export const MEDIA = {
  brand: {
    logo: 'assets/img/brand/logo-leyti.webp',
    ogImage: 'assets/img/brand/og-image.jpg'
  },
  hero: {
    crossfadeMs: 800,
    videos: [
      {
        id: 'v1',
        title: 'LEYTI — Trajectoire',
        hls: 'assets/video/v1/master.m3u8',
        mp4: 'assets/video/v1/leyti-v1-1080p60.mp4',
        poster: 'assets/img/hero/v1-poster.webp',
        lqip: 'assets/img/hero/v1-lqip.webp'
      },
      {
        id: 'v2',
        title: "LEYTI — L'Heure Bordeaux",
        hls: 'assets/video/v2/master.m3u8',
        mp4: 'assets/video/v2/leyti-v2-1080p60.mp4',
        poster: 'assets/img/hero/v2-poster.webp',
        lqip: 'assets/img/hero/v2-lqip.webp'
      }
    ]
  },
  collections: {
    trajectoire: {
      img: 'assets/img/collections/col-trajectoire.webp',
      video: 'assets/video/col-trajectoire.mp4'
    },
    'horizon-26': {
      img: 'assets/img/collections/col-horizon26.webp',
      video: 'assets/video/col-horizon26.mp4'
    },
    cineraria: {
      img: 'assets/img/collections/col-cineraria.webp',
      video: 'assets/video/col-cineraria.mp4'
    },
    'mbekk-mi': {
      img: 'assets/img/collections/col-mbekk-mi.webp',
      video: 'assets/video/col-mbekk-mi.mp4'
    }
  }
};
