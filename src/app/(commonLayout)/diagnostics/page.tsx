import DiagnosticsLanding from "@/components/modules/Home/diagnostics/DiagnosticsLanding"
import { getPublicDiagnosticCatalog } from "@/services/diagnostic.services"
import type { Metadata } from "next"
import { getT } from "@/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  return (await getT()).diagnostics.meta
}

const DiagnosticsPage = async () => <DiagnosticsLanding tests={await getPublicDiagnosticCatalog()} />

export default DiagnosticsPage
