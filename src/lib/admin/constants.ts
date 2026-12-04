import type { ContactStatus, LeadStatus } from "@/db/schema";

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; badge: string; column: string; dot: string }
> = {
  new: { label: "New", badge: "bg-[#FFF3EE] text-[#B83E14]", column: "border-t-[#E86439]", dot: "bg-[#E86439]" },
  contacted: { label: "Contacted", badge: "bg-[#E8F0FE] text-[#1A4FB8]", column: "border-t-[#3B82F6]", dot: "bg-[#3B82F6]" },
  estimate_sent: { label: "Estimate sent", badge: "bg-[#FFF8E1] text-[#8A6100]", column: "border-t-[#F5B301]", dot: "bg-[#F5B301]" },
  won: { label: "Won", badge: "bg-[#ECF6EE] text-[#196C2B]", column: "border-t-[#196C2B]", dot: "bg-[#196C2B]" },
  lost: { label: "Lost", badge: "bg-[#EEF0F1] text-[#5C6268]", column: "border-t-[#9AA1A6]", dot: "bg-[#9AA1A6]" },
};

export const CONTACT_STATUS_META: Record<ContactStatus, { label: string; badge: string }> = {
  prospect: { label: "Prospect", badge: "bg-[#FFF3EE] text-[#B83E14]" },
  contacted: { label: "Contacted", badge: "bg-[#E8F0FE] text-[#1A4FB8]" },
  customer: { label: "Customer", badge: "bg-[#ECF6EE] text-[#196C2B]" },
  inactive: { label: "Inactive", badge: "bg-[#EEF0F1] text-[#5C6268]" },
};

export const SOURCE_OPTIONS = [
  { value: "phone", label: "Phone call" },
  { value: "referral", label: "Referral" },
  { value: "walk-in", label: "Walk-in" },
  { value: "repeat", label: "Repeat customer" },
  { value: "website", label: "Website" },
  { value: "website-popup", label: "Website popup" },
  { value: "manual", label: "Other" },
];
