import { type IReview } from "@/types/medical.types"
import { ChevronDown, Quote, Star } from "lucide-react"
import { BRAND } from "@/lib/brand"
import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import { ui } from "@/lib/theme"

interface ReviewsAndFaqProps {
  bookingWindowDays: number | null
  reviews: IReview[]
  reviewCount: number
  averageRating: number | null
}

/** Real patient reviews (hidden until there are some) next to an FAQ. */
const ReviewsAndFaq = async ({ reviews, reviewCount, averageRating, bookingWindowDays }: ReviewsAndFaqProps) => {
  const { reviews: r, faq: f } = (await getT()).home
  const faqs = [
    { q: fmt(f.q1, { brand: BRAND.name }), a: f.a1 },
    { q: f.q2, a: f.a2 },
    { q: f.q3, a: fmt(f.a3, { brand: BRAND.name }) },
    { q: f.q4, a: fmt(f.a4, { brand: BRAND.name }) },
    { q: f.q5, a: bookingWindowDays ? fmt(f.a5Days, { n: bookingWindowDays }) : f.a5 },
  ]
  return (
  <section className={ui.section.page} aria-labelledby="faq-heading">
    <div className={reviews.length ? "mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr]" : "mx-auto max-w-3xl"}>
      {reviews.length > 0 && (
        <div>
          <p className={ui.eyebrow}>{r.eyebrow}</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-ink">
            {averageRating !== null ? fmt(r.outOf5, { rating: averageRating.toFixed(1) }) : r.whatPatientsSay}
          </h2>
          <p className="mt-2 text-muted-foreground">{reviewCount === 1 ? r.fromOne : fmt(r.fromN, { n: reviewCount })}</p>
          <ul className="mt-8 space-y-4">
            {reviews.map((review) => (
              <li key={review.id}>
                <figure className="relative rounded-3xl bg-card p-6 ring-1 ring-border">
                  <Quote className="absolute right-5 top-5 h-7 w-7 text-muted" aria-hidden="true" />
                  <div className="flex gap-0.5" aria-label={fmt(r.stars, { n: review.rating })}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className={star <= Math.round(review.rating) ? "h-4 w-4 fill-rating text-rating" : "h-4 w-4 text-muted"} />
                    ))}
                  </div>
                  <blockquote className="mt-3 leading-relaxed text-ink">&ldquo;{review.comment}&rdquo;</blockquote>
                  {/* First name only, for privacy */}
                  <figcaption className="mt-4 text-sm font-semibold text-ink">
                    {(review.patient?.name ?? r.patient).split(" ")[0]}
                    {review.doctor?.name && <span className="font-normal text-muted-foreground"> · {fmt(r.visited, { doctor: review.doctor.name })}</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className={ui.eyebrow}>{f.eyebrow}</p>
        <h2 id="faq-heading" className="mt-3 text-4xl font-bold tracking-tight text-ink">{f.title}</h2>
        <div className="mt-8 divide-y divide-border rounded-3xl bg-card ring-1 ring-border">
          {faqs.map((item) => (
            <details key={item.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {item.q}
                <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  </section>
  )
}

export default ReviewsAndFaq
