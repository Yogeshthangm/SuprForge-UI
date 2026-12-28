/**
 * Appearance (theme + brand + density + reduced transparency) for both apps: one boot script that runs before first paint and
 * one runtime setter, so no app hand-writes its own boot string or localStorage logic (CL-M2).
 *
 * Usage (app layout, first in <head>):
 *   const boot = appearanceBootScript({ brands: ['webally-ai', 'glass-green'], defaultBrand: 'webally-ai' });
 *   <script dangerouslySetInnerHTML={{ __html: boot }} />
 * The string is built from the options the APP passes in code (never user input) and JSON-escaped.
 * At runtime: setAppearance({ theme: 'dark' }), setAppearance({ brand: 'glass-green' }, sameOptions),
 * setAppearance({ density: 'compact' }, sameOptions) (density is managed when the options say `density: true`).
 *
 * Reduced transparency (WP08) has four sources, strongest first:
 *   0. a per-load override in the URL, for measurement and screenshots: `?transparency=on` forces glass ON (no kill
 *      switch, even on SwiftShader), `?transparency=off` forces opaque surfaces, `?transparency=auto` follows the probe
 *      and ignores the stored choice. Never stored; marked on <html> as `data-transparency-override="on|off|auto"`, and
 *      the probe does not run under on/off. (A persistent equivalent of on/off for a runner's init script:
 *      localStorage `sf-reduce-transparency` = '0' (glass on) / '1' (opaque).)
 *   1. the user's choice, persisted: `setAppearance({ reduceTransparency: true | false })` → `data-reduce-transparency=""`
 *      or no attribute, whatever the device; `setAppearance({ reduceTransparency: 'auto' })` returns to automatic;
 *   2. automatic (the default): when the device renders WebGL in software (SwiftShader, llvmpipe, softpipe, Microsoft
 *      Basic Render / WARP, or no WebGL at all), i.e. GPU compositing is unavailable → `data-reduce-transparency="auto"`;
 *   3. the OS setting `prefers-reduced-transparency` (CSS only, base.css and the compiled themes).
 * The effective state is always on <html>: `data-reduce-transparency` absent = glass, `""` = opaque by choice/override,
 * `"auto"` = opaque because the probe found software rendering (readAppearance() reports all of it).
 * The renderer probe starts in the boot script but never blocks first paint: it runs in a worker (OffscreenCanvas
 * WebGL; main-thread fallback at idle time) and its result is cached (localStorage `sf-renderer`), so every later load
 * applies the automatic state before first paint; it re-probes once per browser session in the background. Only the
 * first load on a software-rendered device can paint glass before the result arrives and then switch to opaque surfaces.
 *
 * Instant switching (WP08, theme-switch cost): a theme, brand, density or transparency change no longer animates every
 * `transition-colors` element of the page. The CSS transitions the change starts are finished at once — by setAppearance,
 * and by the boot script's attribute observer for any other writer of those attributes — so the browser restyles once
 * instead of running hundreds of colour transitions for 150–300 ms. An element that should keep animating on a theme
 * change opts out with `data-theme-transition`. `color-scheme` comes from the theme CSS (the compiled themes declare it
 * per mode), so native controls and scrollbars switch in the same style recalculation as the tokens.
 */

export type ThemeName = "light" | "dark"

/** The stored reduced-transparency choice: 'on' / 'off' are the user's override, 'auto' follows the renderer probe. */
export type ReduceTransparencyPreference = "auto" | "on" | "off"

/** Density steps of the theme engine (`[data-density]` in base.css / the compiled themes). */
export type Density = "compact" | "comfortable" | "spacious"
export const DENSITIES: readonly Density[] = [
  "compact",
  "comfortable",
  "spacious",
]

export interface AppearanceOptions {
  /**
   * localStorage keys. Defaults: theme `sf-theme`, brand `sf-brand`, density `sf-density`, reduced transparency
   * `sf-reduce-transparency` ('1' on, '0' off, absent = auto), renderer probe cache `sf-renderer` ('s' software,
   * 'h' hardware; the same key in sessionStorage marks "probed in this session").
   */
  storageKeys?: {
    theme?: string
    brand?: string
    density?: string
    reduceTransparency?: string
    renderer?: string
  }
  /**
   * <html> attributes. Defaults: `data-theme`, `data-brand`, `data-density`, `data-reduce-transparency` (base.css kill
   * switch).
   */
  attributes?: {
    theme?: string
    brand?: string
    density?: string
    reduceTransparency?: string
    transparencyOverride?: string
  }
  /** URL query parameter of the per-load transparency override (on | off | auto). Default `transparency`; false = ignored. */
  transparencyQuery?: string | false
  /**
   * Theme used when nothing valid is stored and the OS preference is not followed, and when storage is blocked.
   * Default 'light'.
   */
  defaultTheme?: ThemeName
  /**
   * Follow the OS `prefers-color-scheme` when nothing valid is stored. Default true. SuprWorks (the HRMS app) passes
   * false with `defaultTheme: 'light'` and `storageKeys: { theme: 'suprworks.theme' }`: light until the user picks dark.
   */
  followSystem?: boolean
  /** Allowed brand ids; when omitted the brand is not managed. */
  brands?: readonly string[]
  /** Brand used when nothing valid is stored (defaults to the first of `brands`). */
  defaultBrand?: string
  /**
   * Manage the density step (`data-density`, stored `sf-density`): true = all of compact | comfortable | spacious, or the
   * allowed subset. When omitted (or false) the boot script leaves density alone.
   */
  density?: boolean | readonly Density[]
  /** Density used when nothing valid is stored. Default 'comfortable' (or the first allowed step). */
  defaultDensity?: Density
  /**
   * Also write `style.colorScheme` inline. Default false: the compiled themes declare `color-scheme` per mode, so native
   * controls and scrollbars follow `data-theme` in the same style recalculation, whoever writes the attribute (an
   * inline value would pin the boot-time scheme for any writer that bypasses setAppearance). Set true only for a theme
   * whose CSS has no `color-scheme`.
   */
  colorScheme?: boolean
  /** Automatic reduced transparency on software-rendered devices (renderer probe). Default true. */
  autoReduceTransparency?: boolean
  /** Finish the CSS transitions a theme/brand/density/transparency change starts, so the switch costs one restyle. Default true. */
  instantSwitch?: boolean
}

interface Resolved {
  k: { t: string; b: string; d: string; r: string; g: string }
  a: { t: string; b: string; d: string; r: string; o: string }
  /** Override query parameter, or null. */
  q: string | null
  /** Default theme (no stored theme and no system following, or storage blocked). */
  dt: ThemeName
  /** Follow the OS colour-scheme preference when nothing valid is stored. */
  fs: boolean
  brands: string[] | null
  db: string | null
  /** Allowed densities when density is managed, else null. */
  dn: string[] | null
  dd: string | null
  cs: boolean
  ar: boolean
  is: boolean
}

function resolve(o: AppearanceOptions = {}): Resolved {
  const brands = o.brands ? [...o.brands] : null
  const allowed =
    o.density === true
      ? DENSITIES
      : Array.isArray(o.density)
        ? (o.density as readonly Density[])
        : null
  const dn = allowed ? DENSITIES.filter((x) => allowed.includes(x)) : null
  return {
    k: {
      t: o.storageKeys?.theme ?? "sf-theme",
      b: o.storageKeys?.brand ?? "sf-brand",
      d: o.storageKeys?.density ?? "sf-density",
      r: o.storageKeys?.reduceTransparency ?? "sf-reduce-transparency",
      g: o.storageKeys?.renderer ?? "sf-renderer",
    },
    a: {
      t: o.attributes?.theme ?? "data-theme",
      b: o.attributes?.brand ?? "data-brand",
      d: o.attributes?.density ?? "data-density",
      r: o.attributes?.reduceTransparency ?? "data-reduce-transparency",
      o: o.attributes?.transparencyOverride ?? "data-transparency-override",
    },
    q:
      o.transparencyQuery === false
        ? null
        : (o.transparencyQuery ?? "transparency"),
    dt: o.defaultTheme === "dark" ? "dark" : "light",
    fs: o.followSystem ?? true,
    brands,
    db: brands ? (o.defaultBrand ?? brands[0] ?? null) : null,
    dn,
    dd: dn
      ? o.defaultDensity && dn.includes(o.defaultDensity)
        ? o.defaultDensity
        : dn.includes("comfortable")
          ? "comfortable"
          : (dn[0] ?? null)
      : null,
    cs: o.colorScheme ?? false,
    ar: o.autoReduceTransparency ?? true,
    is: o.instantSwitch ?? true,
  }
}

/** WebGL renderer strings of software rasterisers (the same classes as the benchmark's v1-env.ts renderer evidence). */
export const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|software|basic render|warp/i

/** True when a WebGL renderer string names a software rasteriser; no WebGL at all (`null`) also counts as software. */
export function isSoftwareRenderer(renderer: string | null): boolean {
  return renderer === null || SOFTWARE_RENDERER.test(renderer)
}

/** Global flag: setAppearance already finished this change's transitions, so the boot observer skips it. */
const SETTLED = "__sfAppearanceSettled"

// The boot script inlines the same logic as settleTransitions() and isSoftwareRenderer() (it cannot import modules);
// appearance.test.ts runs both against the same fixtures so they cannot drift.
const BOOT_SETTLE =
  "function S(){if(!document.getAnimations)return;var l=document.getAnimations(),f=[],i;for(i=0;i<l.length;i++){var x=l[i],e=x.effect&&x.effect.target;" +
  'if(x.pending&&x.transitionProperty!==undefined&&!(e&&e.closest&&e.closest("[data-theme-transition]")))f.push(x)}for(i=0;i<f.length;i++){try{f[i].finish()}catch(_){}}}'
const WORKER_SRC =
  "try{var g=new OffscreenCanvas(1,1).getContext('webgl');if(g){var x=g.getExtension('WEBGL_debug_renderer_info');" +
  "var r=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));var l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext();postMessage({r:r})}else postMessage({})}catch(e){postMessage({})}"

/**
 * Inline boot script: stored theme else the OS preference (or `defaultTheme` when `followSystem: false`); stored brand
 * if allowed else the default; stored density if allowed else the default (when managed); reduced transparency from the
 * user's choice, else the cached renderer probe (plus one background re-probe per session); the instant-switch observer.
 * Errors (storage blocked) fall back to `defaultTheme` (light) + the defaults. A constant the app authors.
 */
export function appearanceBootScript(options?: AppearanceOptions): string {
  const cfg = JSON.stringify(resolve(options)).replace(/</g, "\\u003c")
  return (
    "(function(){var c=" +
    cfg +
    ";var d=document.documentElement,w=window,R=" +
    SOFTWARE_RENDERER.toString() +
    ';var t=c.dt;try{t=localStorage.getItem(c.k.t);if(t!=="light"&&t!=="dark"){t=c.fs?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):c.dt}}catch(e){t=c.dt}' +
    "d.setAttribute(c.a.t,t);if(c.cs)d.style.colorScheme=t;" +
    "if(c.brands){var b=null;try{b=localStorage.getItem(c.k.b)}catch(e){}d.setAttribute(c.a.b,c.brands.indexOf(b)>=0?b:c.db)}" +
    "if(c.dn){var n=null;try{n=localStorage.getItem(c.k.d)}catch(e){}d.setAttribute(c.a.d,c.dn.indexOf(n)>=0?n:c.dd)}" +
    BOOT_SETTLE +
    // A(sw): cache the probe result and apply it unless an on/off override or the user's stored choice decides.
    'function A(sw,t0,how){try{performance.measure("sf-renderer-probe",{start:t0,detail:how})}catch(e){}' +
    'var q=null;try{localStorage.setItem(c.k.g,sw?"s":"h");sessionStorage.setItem(c.k.g,"1");q=localStorage.getItem(c.k.r)}catch(e){}' +
    'var v=d.getAttribute(c.a.o);if(v==="on"||v==="off"||(v!=="auto"&&(q==="1"||q==="0")))return;' +
    'if(sw)d.setAttribute(c.a.r,"auto");else if(d.getAttribute(c.a.r)==="auto")d.removeAttribute(c.a.r)}' +
    // M(): main-thread probe (fallback, at idle time); no WebGL at all counts as software.
    'function M(){var t0=performance.now(),sw=null;try{var v=document.createElement("canvas"),g=v.getContext("webgl")||v.getContext("experimental-webgl");' +
    'if(!g)sw=true;else{var x=g.getExtension("WEBGL_debug_renderer_info");sw=R.test(String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)));var l=g.getExtension("WEBGL_lose_context");if(l)l.loseContext()}}catch(e){}' +
    'if(sw!==null)A(sw,t0,"main")}' +
    "function I(){if(w.requestIdleCallback)requestIdleCallback(M,{timeout:3000});else setTimeout(M,1000)}" +
    // P(): worker probe (off the main thread); a worker without WebGL in workers falls back to M().
    "function P(){var t0=performance.now(),u=null,k=null;function done(){try{k.terminate();URL.revokeObjectURL(u)}catch(e){}}" +
    'try{if(typeof Worker!=="function"||typeof OffscreenCanvas!=="function")throw 0;u=URL.createObjectURL(new Blob([' +
    JSON.stringify(WORKER_SRC) +
    '],{type:"text/javascript"}));k=new Worker(u);' +
    'k.onmessage=function(m){done();var r=m.data&&m.data.r;if(typeof r==="string")A(R.test(r),t0,"worker");else I()};k.onerror=function(){done();I()}}catch(e){done();I()}}' +
    // o: the per-load URL override (on = glass forced, off = opaque forced, auto = probe, ignoring the stored choice).
    'var o=null;if(c.q){try{o=new URLSearchParams(location.search).get(c.q)}catch(e){}if(o!=="on"&&o!=="off"&&o!=="auto")o=null}if(o)d.setAttribute(c.a.o,o);' +
    "var p=null,g=null,s=null;try{p=localStorage.getItem(c.k.r);g=localStorage.getItem(c.k.g);s=sessionStorage.getItem(c.k.g)}catch(e){}" +
    'if(o==="off"||(!o&&p==="1"))d.setAttribute(c.a.r,"");else if(o!=="on"&&(o==="auto"||p!=="0")&&c.ar&&g==="s")d.setAttribute(c.a.r,"auto");' +
    'if(c.ar&&!s&&o!=="on"&&o!=="off")P();' +
    'if(c.is&&typeof MutationObserver==="function")new MutationObserver(function(){if(!w.' +
    SETTLED +
    ")S()}).observe(d,{attributes:true,attributeFilter:[c.a.t,c.a.b,c.a.d,c.a.r]})})();"
  )
}

export interface Appearance {
  theme?: ThemeName
  brand?: string
  /** A density step (applied when allowed by `density`; any step when the option is omitted). */
  density?: Density
  /** true / false = the user's persisted override; 'auto' = follow the renderer probe (clears the override). */
  reduceTransparency?: boolean | "auto"
}

export interface AppearanceState {
  theme: ThemeName
  brand: string | null
  /** The `data-density` step, or null when it is missing or not a known step. */
  density: Density | null
  /** Effective: the kill switch is on (by the user or automatically). */
  reduceTransparency: boolean
  /** The stored choice ('auto' when nothing is stored). */
  reduceTransparencyPreference: ReduceTransparencyPreference
  /** On because the renderer probe found software rendering (`data-reduce-transparency="auto"`). */
  reduceTransparencyAuto: boolean
  /** Last renderer probe result: true software, false hardware, null not probed yet (or storage blocked). */
  softwareRendering: boolean | null
  /** The per-load URL override this page was opened with (`?transparency=`), until the user changes transparency. */
  transparencyOverride: "on" | "off" | "auto" | null
}

function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* storage blocked: the attribute still applies for this page */
  }
}

/**
 * Finishes the CSS transitions that the last style change started (the pending ones), except inside
 * `[data-theme-transition]`, so a page-wide token change restyles once instead of animating every colour transition.
 * Reads `document.getAnimations()` (which flushes style). setAppearance calls it; call it after any other page-wide
 * token change (e.g. an accent colour written on <html>). Returns how many transitions it finished.
 */
export function settleTransitions(): number {
  if (
    typeof document === "undefined" ||
    typeof document.getAnimations !== "function"
  )
    return 0
  // Two passes: read every animation's state first (one style flush), then finish — interleaving would make the browser
  // re-flush style for each finished element.
  const started = document.getAnimations().filter((a) => {
    const target = (a.effect as KeyframeEffect | null)?.target
    return (
      a.pending &&
      (a as Partial<CSSTransition>).transitionProperty !== undefined &&
      !target?.closest?.("[data-theme-transition]")
    )
  })
  let n = 0
  for (const a of started) {
    try {
      a.finish()
      n++
    } catch {
      /* infinite or zero-rate animation: leave it */
    }
  }
  return n
}

/** Applies and remembers any part of the appearance. Pass the same options the boot script got. */
export function setAppearance(
  next: Appearance,
  options?: AppearanceOptions
): void {
  const c = resolve(options)
  const d = document.documentElement
  if (next.theme) {
    d.setAttribute(c.a.t, next.theme)
    if (c.cs) d.style.colorScheme = next.theme
    store(c.k.t, next.theme)
  }
  if (
    next.brand !== undefined &&
    (!c.brands || c.brands.includes(next.brand))
  ) {
    d.setAttribute(c.a.b, next.brand)
    store(c.k.b, next.brand)
  }
  if (
    next.density !== undefined &&
    (c.dn ?? DENSITIES).includes(next.density)
  ) {
    d.setAttribute(c.a.d, next.density)
    store(c.k.d, next.density)
  }
  const r = next.reduceTransparency
  // The user's own choice supersedes a URL override for the rest of the page's life.
  if (r !== undefined) d.removeAttribute(c.a.o)
  if (r === true) {
    d.setAttribute(c.a.r, "")
    store(c.k.r, "1")
  } else if (r === false) {
    d.removeAttribute(c.a.r)
    store(c.k.r, "0")
  } else if (r === "auto") {
    store(c.k.r, null)
    if (c.ar && load(c.k.g) === "s") d.setAttribute(c.a.r, "auto")
    else d.removeAttribute(c.a.r)
  }
  if (c.is) {
    settleTransitions()
    // The boot observer's callback for these writes runs in this task's microtask checkpoint, before this reset.
    const w = window as unknown as Record<string, boolean>
    w[SETTLED] = true
    queueMicrotask(() => {
      w[SETTLED] = false
    })
  }
}

/** Current appearance as the <html> attributes and the stored choices say (client only). */
export function readAppearance(options?: AppearanceOptions): AppearanceState {
  const c = resolve(options)
  const d = document.documentElement
  const stored = load(c.k.r)
  const renderer = load(c.k.g)
  const density = d.getAttribute(c.a.d) as Density | null
  return {
    theme: d.getAttribute(c.a.t) === "dark" ? "dark" : "light",
    brand: d.getAttribute(c.a.b),
    density: density && DENSITIES.includes(density) ? density : null,
    reduceTransparency: d.hasAttribute(c.a.r),
    reduceTransparencyPreference:
      stored === "1" ? "on" : stored === "0" ? "off" : "auto",
    reduceTransparencyAuto: d.getAttribute(c.a.r) === "auto",
    transparencyOverride: ((v) =>
      v === "on" || v === "off" || v === "auto" ? v : null)(
      d.getAttribute(c.a.o)
    ),
    softwareRendering:
      renderer === "s" ? true : renderer === "h" ? false : null,
  }
}

/** Subscribes to changes of the appearance attributes (for useSyncExternalStore). */
export function subscribeAppearance(
  callback: () => void,
  options?: AppearanceOptions
): () => void {
  const c = resolve(options)
  const mo = new MutationObserver(callback)
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [c.a.t, c.a.b, c.a.d, c.a.r, c.a.o],
  })
  return () => mo.disconnect()
}

/** True when the user asked for reduced motion (use for JS scrolling: `behavior: smoothScrollBehavior()`). */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/** `'smooth'` unless reduced motion is requested, then `'auto'` (CL minor: JS smooth scroll ignored reduced motion). */
export function smoothScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth"
}

/**
 * Theme-only boot script (stored `sf-theme`, else the OS preference; the stored reduced-transparency choice; instant
 * switching) — the pre-existing export, now generated here. No renderer probe: it is for themes without translucent
 * materials (Atlas flat). Glass apps use appearanceBootScript(), whose automatic reduced transparency is on by default.
 */
export const themeBootScript = appearanceBootScript({
  autoReduceTransparency: false,
})
