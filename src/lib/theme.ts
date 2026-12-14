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
  iconTilePanel: "flex shrink-0 items-center justify-center rounded-xl bg-white/10 text-panel-accent",
} as const
