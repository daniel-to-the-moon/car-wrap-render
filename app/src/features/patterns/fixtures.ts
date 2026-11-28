import type { WrapPattern } from '@/domain/types';

export const PREVIEW_PATTERNS: WrapPattern[] = [
  {
    id: 'preview-racing',
    name: '赤焰条纹',
    palette: ['#19202A', '#E84343', '#FCEBE6'],
    license: 'CC0-1.0',
    preview:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAA4ElEQVR42u3ZwQnDMBBEUbfhW85pw/23EQJuIQdjIhA2krWSF2s+CKaA/84zza+3Zb/18993WXxnDMhtQtebAMr1ZYB4fQGgX38FQNRnAZT6NABUnwCw6s8AXP0BQKyPAGh9AHDrdwC6PgKg9QHArd8B6Hp/wMP1zoDn6z0BXerdAL3qfQAd6x0AfevvArrX3wIo1LcDROobATr1LQCp+mqAWn0dQLC+AqBZbwXI1psAyvVlgHh9AaBffwVA1GcBlPo0AFSfALDqzwBc/QFArI8AaH0AcOutT/0ADMAA6G4Dwn5d6cA6EUUAAAAASUVORK5CYII=',
  },
  {
    id: 'preview-geometry',
    name: '海岸几何',
    palette: ['#102C45', '#44BAA9', '#E3E7CA'],
    license: 'CC0-1.0',
    preview:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAABJ0lEQVR42tWY2w3CMBAEpwQKoQwolhYogTb4oA2CIqEoD8eX+LEr3W/ErELs2+Fyvd+ej9C8P6/QDD8RmhAMB56RysCx3DoZOPzuRDJw5v+nkIGT31D3DJw/B/pmoMhZ1jEDpc7jXhkoeKd0yUDZe7F9Borf7Y0zUGM/aZmBSjtWswzU2xPbZKDqrtsgA2r7fZQHwY4S4kGzZ+XzINsVM3lQ7rs5PIh39l0e9L1DmgcLd5LgwcX/bPFg5LBWefDycEse7FzijAdHHzrlwdTp/nnw9dIjD9Zu/Vdo1Pb7KA+CHSXEg2bPyudBtitm8qDcd3N4EO/suzzoe4c0DxbuJMGDi//Z4sHIYa3y4OXhljzYucQZD44+dMqDqdP98+DrpUcerN36MF/qdfEPmbQJgwAAAABJRU5ErkJggg==',
  },
  {
    id: 'preview-grid',
    name: '夜幕网格',
    palette: ['#221831', '#A782DE', '#E7C9FA'],
    license: 'CC0-1.0',
    preview:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAwCAIAAAAuKetIAAAAaElEQVR42u3WsQnAMAwAQY2R2htkxSyTWbyE2+zgyoH0qmVyIFCj5grBx9PnO/c1kql8E9sDvtWOM5nKNwAAAAAAAHsDtJAW8sQAAAAAAFpIC2khTwwAAAAAoIW0kBbyxAAAAAAAPwMsnPB+RneU4PEAAAAASUVORK5CYII=',
  },
].map(({ preview, ...pattern }) => ({ ...pattern, texture: preview, thumbnail: preview }));
