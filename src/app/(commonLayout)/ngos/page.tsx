import ComingSoonPage from "@/components/modules/Home/ComingSoonPage"
import { getT } from "@/i18n/server"
import { HandHeart } from "lucide-react"
import type { Metadata } from "next"

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).common.ngos.meta }
}

const NgosPage = async () => {
  const n = (await getT()).common.ngos
  return (
    <ComingSoonPage
      icon={HandHeart}
      eyebrow={n.eyebrow}
      title={n.title}
      description={n.description}
      plans={[n.p1, n.p2, n.p3, n.p4]}
    />
  )
}

export default NgosPage
