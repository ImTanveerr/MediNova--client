import { type IReview } from "@/types/medical.types"
import { MessageCircleQuestion, Quote, Star } from "lucide-react"
import FaqAccordion, { type FaqItem } from "./FaqAccordion"
import { BRAND } from "@/lib/brand"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"
import { cn } from "@/lib/utils"

interface ReviewsAndFaqProps {
  bookingWindowDays: number | null
  reviews: IReview[]
  reviewCount: number
  averageRating: number | null
}

/** Real patient reviews (hidden until there are some) next to an FAQ. */
const ReviewsAndFaq = async ({ reviews, reviewCount, averageRating, bookingWindowDays }: ReviewsAndFaqProps) => {
  const { reviews: r, faq: f } = (await getT()).home
  const faqs: FaqItem[] = [
    { icon: "account", q: fmt(f.q1, { brand: BRAND.name }), a: f.a1 },
    { icon: "pay", q: f.q2, a: f.a2 },
    { icon: "reports", q: f.q3, a: fmt(f.a3, { brand: BRAND.name }) },
    { icon: "delivery", q: f.q4, a: fmt(f.a4, { brand: BRAND.name }) },
    { icon: "booking", q: f.q5, a: bookingWindowDays ? fmt(f.a5Days, { n: bookingWindowDays }) : f.a5 },
  ]
  return (
  <section className={cn(ui.section.page, "relative isolate overflow-hidden")} aria-labelledby="faq-heading">
    <div className="pointer-events-none absolute -left-40 bottom-0 -z-10 h-[26rem] w-[26rem] rounded-full bg-primary/10 blur-[110px]" aria-hidden="true" />
    <div className="mx-auto max-w-6xl space-y-20">
      {reviews.length > 0 && (
        <div>
          <p className={ui.eyebrow}>{r.eyebrow}</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-ink">
            {averageRating !== null ? fmt(r.outOf5, { rating: averageRating.toFixed(1) }) : r.whatPatientsSay}
          </h2>
          <p className="mt-2 text-muted-foreground">{reviewCount === 1 ? r.fromOne : fmt(r.fromN, { n: reviewCount })}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <li key={review.id}>
                <figure className={cn(ui.hoverCard, "p-6")}>
                  <span className={ui.cornerBlob} aria-hidden="true" />
                  <Quote className="absolute right-5 top-5 h-7 w-7 text-primary/30" aria-hidden="true" />
                  <div className="relative flex gap-0.5" aria-label={fmt(r.stars, { n: review.rating })}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={star <= Math.round(review.rating) ? "h-4 w-4 fill-rating text-rating" : "h-4 w-4 text-muted"} />
                    ))}
                  </div>
                  <blockquote className="relative mt-3 leading-relaxed text-ink">&ldquo;{review.comment}&rdquo;</blockquote>
                  {/* First name only, for privacy */}
                  <figcaption className="relative mt-4 text-sm font-semibold text-ink">
                    {(review.patient?.name ?? r.patient).split(" ")[0]}
                    {review.doctor?.name && <span className="font-normal text-muted-foreground"> · {fmt(r.visited, { doctor: review.doctor.name })}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className={cn("h-14 w-14", ui.iconTileGradient)} aria-hidden="true">
            <MessageCircleQuestion className="h-6 w-6" />
          </span>
          <p className={cn("mt-6", ui.eyebrow)}>{f.eyebrow}</p>
          <h2 id="faq-heading" className={cn("mt-3", ui.heading)}>{f.title}</h2>
          <p className={cn("mt-4 max-w-sm", ui.lead)}>{f.lead}</p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            {fmt(f.count, { n: faqs.length })}
          </p>
        </div>
        <FaqAccordion items={faqs} />
      </div>
    </div>
  </section>
  )
}

export default ReviewsAndFaq
