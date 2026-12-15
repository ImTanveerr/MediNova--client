import { fmt } from "@/i18n/define"
import { getT } from "@/i18n/server"
import LiveQueueBoard from "@/components/modules/Queue/LiveQueueBoard"
import { getQueueSnapshot } from "@/services/queue.services"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

type Props = { params: Promise<{ doctorId: string }> }

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const snapshot = await getQueueSnapshot((await params).doctorId)
  const t = (await getT()).site.queue
  return { title: snapshot ? fmt(t.titleFor, { name: snapshot.doctor.name }) : t.title }
}

/** Public waiting-room screen (no navbar, no login). Opened from the doctor's Patient queue page. */
const LiveQueuePage = async ({ params }: Props) => {
  const { doctorId } = await params
  const snapshot = await getQueueSnapshot(doctorId)
  if (!snapshot) notFound()
  return <LiveQueueBoard doctorId={doctorId} initial={snapshot} />
}

export default LiveQueuePage
