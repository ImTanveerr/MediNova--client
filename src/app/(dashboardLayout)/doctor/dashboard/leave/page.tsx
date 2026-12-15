import LeaveManager from "@/components/modules/Hospital/LeaveManager"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Leave & Days Off" }

const Page = () => <LeaveManager mode="doctor" />

export default Page
