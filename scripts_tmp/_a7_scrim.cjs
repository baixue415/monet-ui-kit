/* M7-A7 追加：壁纸面纱滑杆（theme.scrim 可调 + 控制台滑杆 + smoke） */
const fs = require('fs');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => fs.writeFileSync(f, s);
const must = (s, a, b, tag) => {
  if (!s.includes(a)) throw new Error('MISS[' + tag + ']: ' + a.slice(0, 90));
  return s.split(a).join(b);
};

/* 1) theme.js：state.scrim 用户值（null = 自适应）；scrim() 优先读用户值 */
{
  let s = read('src/theme.js');
  s = must(s, `    /* 与 .m-scrim 同比例的面纱（皮肤驱动采样时要垫在壁纸后面）；深色 + 亮壁纸时按平均亮度自动加厚 */
    scrim() {
      const base = state.dark ? SCRIM_ALPHA.dark : SCRIM_ALPHA.light;
      if (!state.dark || state.wallLum == null) return base;
      const need = (state.wallLum - 0.10) / Math.max(state.wallLum, 1e-4);
      return clamp(Math.max(base, need), base, 0.86);
    },`,
  `    /* 与 .m-scrim 同比例的面纱（皮肤驱动采样时要垫在壁纸后面）；深色 + 亮壁纸时按平均亮度自动加厚。
       R12-A7：state.scrim 用户值（0–0.8）存在时优先——滑杆可调，null 回自适应 */
    scrim() {
      if (state.scrim != null) return clamp(state.scrim, 0, 0.8);
      const base = state.dark ? SCRIM_ALPHA.dark : SCRIM_ALPHA.light;
      if (!state.dark || state.wallLum == null) return base;
      const need = (state.wallLum - 0.10) / Math.max(state.wallLum, 1e-4);
      return clamp(Math.max(base, need), base, 0.86);
    },`, 'theme.scrim');
  s = must(s, `    set(patch) {
      Object.assign(state, patch);
      if (state.contrast != null) state.contrast = clamp(+state.contrast, -1, 1);`,
  `    set(patch) {
      Object.assign(state, patch);
      if (state.contrast != null) state.contrast = clamp(+state.contrast, -1, 1);
      if (patch && 'scrim' in patch && patch.scrim !== null) state.scrim = clamp(+patch.scrim, 0, 0.8);`, 'theme.set');
  write('src/theme.js', s);
}

/* 2) gallery.js：控制台加面纱滑杆（contrast 滑杆后） */
{
  let s = read('src/gallery.js');
  s = must(s, `        <input class="m-slider__input" type="range" data-m-slider data-theme-param="contrast" min="-1" max="1" step="0.25" value="\${st.contrast}" aria-label="对比度">
      </div>`,
  `        <input class="m-slider__input" type="range" data-m-slider data-theme-param="contrast" min="-1" max="1" step="0.25" value="\${st.contrast}" aria-label="对比度">
        <input class="m-slider__input" type="range" data-m-slider data-theme-param="scrim" min="0" max="0.8" step="0.05" value="\${st.scrim == null ? api.scrim() : st.scrim}" aria-label="壁纸面纱">
      </div>`, 'g.scrim');
  write('src/gallery.js', s);
}

console.log('A7 patch ok');
