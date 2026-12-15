/**
 * Shared class recipes for public-page sections, built only from the colour tokens in
 * src/styles/theme.css. Use these instead of writing colours by hand, so every section matches.
 *
 *   <section className={ui.section.page}>          off-white band
 *   <section className={ui.section.surface}>       white band (alternate with page)
 *   <p className={ui.eyebrow}> / <h2 className={ui.heading}> / <p className={ui.lead}>
 *   <div className={ui.card}>                      white card with a hairline border
 *   <div className={ui.panel}>                     navy emphasis panel (same in both themes)
 *   <span className={ui.iconTile}>                 soft brand tile for an icon
 *
 * Interactive card style (used across the site): put `ui.hoverCard` on the card (it adds `group`),
 * `ui.cornerBlob` as its first child, and `ui.iconTileGradient` around the main icon.
 *   <div className={cn(ui.hoverCard, "p-6")}><span className={ui.cornerBlob} aria-hidden /> …</div>
 */
const sectionSpacing = "px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24"

export const ui = {
  section: {
    page: `bg-page ${sectionSpacing}`,
    surface: `bg-card ${sectionSpacing}`,
  },
  container: "mx-auto max-w-6xl",
  eyebrow: "text-sm font-semibold uppercase tracking-[0.2em] text-primary",
  heading: "text-4xl font-bold tracking-tight text-ink sm:text-5xl",
  lead: "text-muted-foreground",
  card: "rounded-3xl border border-border bg-card",
  panel: "bg-panel text-panel-foreground",
  iconTile: "flex shrink-0 items-center justify-center rounded-xl bg-accent text-primary",
  iconTileSolid: "flex shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground",
  iconTilePanel: "flex shrink-0 items-center justify-center rounded-xl bg-panel-tint text-panel-accent",
  /** Card that lifts, glows teal and outlines on hover. Its corner blob is layered behind the content. */
  hoverCard:
    "group relative isolate overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10 hover:ring-primary/40",
  /** Soft teal circle in a card's top-right corner that grows on hover. */
  cornerBlob:
    "pointer-events-none absolute -right-8 -top-8 -z-10 h-28 w-28 rounded-full bg-primary/10 transition-transform dark:bg-primary/20 duration-500 group-hover:scale-150",
  /** Gradient icon tile that tilts on hover (set the size, e.g. "h-12 w-12"). */
  iconTileGradient:
    "relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-primary text-primary-foreground shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110",
} as const
