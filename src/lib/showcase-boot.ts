import { DESKTOP_SCENE_QUERY } from "./monitor";

/**
 * Inline script for the start page. It decides before the first paint whether the desk scene is
 * the start view (desktop condition met and no deep link), so desktop visitors see no switch.
 */
export const SHOWCASE_BOOT_SCRIPT = `(function(){try{if(!location.hash&&window.matchMedia(${JSON.stringify(
  DESKTOP_SCENE_QUERY,
)}).matches){document.documentElement.setAttribute("data-mode","showcase")}}catch(e){}})();`;
