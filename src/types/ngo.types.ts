export type NgoInquiryStatus = "NEW" | "CONTACTED" | "PARTNERED" | "DECLINED"

export interface INgoInquiryPayload {
  organization: string
  contactName: string
  email: string
  phone?: string | null
  message: string
}

export interface INgoInquiry extends INgoInquiryPayload {
  id: string
  status: NgoInquiryStatus
  adminNote: string | null
  createdAt: string
  updatedAt: string
}
