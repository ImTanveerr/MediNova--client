import AdmissionsList from "@/components/modules/Hospital/AdmissionsList"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "My Inpatients" }

const Page = () => <AdmissionsList mode="doctor" canDischarge />

export default Page
