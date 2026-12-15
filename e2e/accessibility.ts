import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

/**
 * Runs the axe accessibility check (WCAG 2.1 A and AA) on the page as it is now and fails with a
 * short list of problems. The Next.js dev-tools button is left out: it's not part of the site.
 */
export const expectAccessible = async (page: Page, label = page.url()) => {
  // Entrance animations fade content in; checking mid-fade reports false contrast problems. Wait
  // for every one-off animation to finish (endless decorative ones, like the heartbeat, are ignored).
  await page.waitForTimeout(300)
  await page.evaluate(async () => {
    await Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ])
  })
  await page.waitForTimeout(300)
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude("nextjs-portal")
    .analyze()
  const problems = violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.length} element(s), e.g. ${v.nodes[0]?.target.join(" ")}`)
  expect(problems, `accessibility problems on ${label}`).toEqual([])
}
