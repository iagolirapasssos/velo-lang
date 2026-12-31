// The JavaScript face of VelloCSS: the library is libs/vellocss/vellocss.velo, and this gives its functions names and options in the way of JavaScript.
import * as v from "../../../libs/vellocss/vellocss.velo";

const plain = (x) => JSON.parse(JSON.stringify(x));
export const VERSION = v.VERSION;
export const PRESETS = plain(v.PRESETS);
export const CLASSES = plain(v.CLASSES);
/** The whole style sheet. */
export const sheet = ({ theme = null, classes = [], minify = false } = {}) => v.sheet(theme, classes, minify);
/** The style sheet with only the utilities that these sources (HTML, JSX, templates...) use. */
export const build = (sources, { theme = null, minify = true } = {}) => v.build([].concat(sources), theme, minify);
/** The variables of a theme. */
export const tokens = (theme = null) => v.tokens(theme);
/** The rules of these utility classes, without the rest. */
export const utilities = (names) => v.utilities(names);
/** The declarations of one utility class, or null. */
export const utility = (name) => v.utility(name) ?? null;
export const classesIn = (source) => [...v.classes_in(source)];
export const commonClasses = () => [...v.common_classes()];
export const palette = (color) => plain(v.palette(color));
export const contrast = (a, b) => v.contrast(a, b);
export const readableOn = (background) => v.readable_on(background);
export const minify = (css) => v.minify(css);
// for pages
export const setMode = (mode) => v.set_mode(mode);
export const mode = () => v.mode();
export const toggleMode = () => v.toggle_mode();
export const rememberMode = () => v.remember_mode();
export const toast = (message, { tone = "primary", seconds = 4 } = {}) => v.toast(message, tone, seconds);
export const tabs = (selector = ".vl-tabs") => v.tabs(selector);
