// 五套背景，每套的连线、衬边、卡片边的颜色单独配，压在山和云上都看得清
import type { ViewSet } from '../rules/view';
export interface Theme { label: string; pic: string; line: string; halo: string; rule: string; cardBd: string; dead: string; plus: string; sheet: string }
export const THEMES: Record<ViewSet['bg'], Theme> = {
  dawn: { label: '晨光', pic: 'bg-dawn.jpg', line: '#544b3f', halo: 'rgba(250,245,234,.62)', rule: '#cfc6b2', cardBd: '#d8ccb4', dead: 'rgba(233,227,213,.95)', plus: 'rgba(62,56,46,.62)', sheet: '#fbf5e8' },
  hill: { label: '青山', pic: 'bg-hill.jpg', line: '#40503f', halo: 'rgba(248,248,236,.62)', rule: '#c0cab0', cardBd: '#ccd2b9', dead: 'rgba(229,232,216,.95)', plus: 'rgba(44,62,44,.62)', sheet: '#f9f7e9' },
  cloud: { label: '云海', pic: 'bg-cloud.jpg', line: '#42505f', halo: 'rgba(250,250,247,.62)', rule: '#c2ccd4', cardBd: '#cbd3d9', dead: 'rgba(229,232,234,.95)', plus: 'rgba(44,58,78,.62)', sheet: '#f9f8f3' },
  dusk: { label: '晚霞', pic: 'bg-dusk.jpg', line: '#594631', halo: 'rgba(255,245,222,.62)', rule: '#dcc79f', cardBd: '#e2cda6', dead: 'rgba(239,227,203,.95)', plus: 'rgba(72,54,34,.62)', sheet: '#fdf3df' },
  paper: { label: '素纸', pic: 'bg-paper.jpg', line: '#7d6e5a', halo: 'rgba(244,236,220,0)', rule: '#d8cab2', cardBd: '#d8c9af', dead: 'rgba(232,223,207,.95)', plus: 'rgba(110,98,82,.7)', sheet: '#f9f2e4' },
};
