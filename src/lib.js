/* 给新壳用的纯净入口（不含图鉴）：window.MonetKitLib = { ...MonetKit, createTheme, ... }
   新页面只需引 vendor/mcu.iife.js + monet-kit.js + styles/tokens.css + styles/kit.css。 */
import MonetKit, { hydrateIcons, VARIANTS, SIZES } from './kit.js';
import { createTheme, SCHEME_OPTIONS, DEFAULT_THEME } from './theme.js';
import { createSkin } from './skin.js';

const lib = {
  start: MonetKit.start,
  toast: MonetKit.toast,
  openDialog: MonetKit.openDialog,
  dialog: MonetKit.dialog,
  menu: MonetKit.menu,
  select: MonetKit.select,
  tabs: MonetKit.tabs,
  popover: MonetKit.popover,
  setSaveState: MonetKit.setSaveState,
  muteToasts: MonetKit.muteToasts,
  unmuteToasts: MonetKit.unmuteToasts,
  toastsMuted: MonetKit.toastsMuted,
  toastHistory: MonetKit.toastHistory,
  setToastDone: MonetKit.setToastDone,
  resolveAllToasts: MonetKit.resolveAllToasts,
  clearResolvedToasts: MonetKit.clearResolvedToasts,
  hydrateIcons,
  createTheme,
  createSkin,
  SCHEME_OPTIONS,
  DEFAULT_THEME,
  VARIANTS,
  SIZES,
  version: MonetKit.version,
};

window.MonetKitLib = lib;
export default lib;
