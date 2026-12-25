import { createTheme } from './theme.js';
import { drawWallpaper, wallpaperLum } from './wallpaper.js';
import { mountGallery, DEMO_COUNT } from './gallery.js';
import { createSkin } from './skin.js';
import MonetKit from './kit.js';
import { runAudit } from './audit.js';
import { SNIPPETS, AI_CONTRACT } from './snippets.js';

const theme = createTheme();
const canvas = document.getElementById('m-wallpaper');
drawWallpaper(canvas);
theme.setWall(wallpaperLum(canvas));

let skin = null;
let rid = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(rid);
  rid = requestAnimationFrame(() => {
    drawWallpaper(canvas);
    if (skin) skin.solve();
  });
});

const gallery = mountGallery(theme, canvas);

/* M2 皮肤驱动：主题 / 滚动 / resize 后对可见玻璃卡面重新求解 */
skin = createSkin({ theme, canvas });
skin.start();

/* 调试 / 自动化入口（与 monet-glass-shell 的 window.__glass 同类） */
window.MonetKit = MonetKit;
window.__theme = theme;
window.__gallery = gallery;
window.__skin = skin;
window.__audit = () => runAudit({ theme, expectedDemos: DEMO_COUNT });
window.__snippets = SNIPPETS;
window.__contract = AI_CONTRACT;
window.__seeds = () => gallery.candidates();
