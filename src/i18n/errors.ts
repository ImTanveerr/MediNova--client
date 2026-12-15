import { type Locale } from "./config"

/*
 * Error messages arrive in English: from form checks on this site and from the API. When the site
 * is in Bangla they are translated here, in one place, before anyone sees them. Exact phrases are
 * looked up first, then common shapes ("Name must be at least 5 characters"). Anything unknown is
 * shown as it came, in English, so nothing is ever lost.
 */

/** Field names that appear inside validation messages. */
const FIELDS: Record<string, string> = {
  Name: "নাম",
  Email: "ইমেইল",
  Password: "পাসওয়ার্ড",
  "Current password": "বর্তমান পাসওয়ার্ড",
  "New password": "নতুন পাসওয়ার্ড",
  "Contact number": "যোগাযোগ নম্বর",
  Phone: "ফোন",
  Address: "ঠিকানা",
  "Appointment fee": "অ্যাপয়েন্টমেন্ট ফি",
  Experience: "অভিজ্ঞতা",
  Designation: "পদবি",
  Qualification: "যোগ্যতা",
  "Current working place": "বর্তমান কর্মস্থল",
  "Registration number": "রেজিস্ট্রেশন নম্বর",
  Reason: "কারণ",
  Diagnosis: "রোগনির্ণয়",
  "Ward name": "ওয়ার্ডের নাম",
  Doctor: "ডাক্তার",
  Patient: "রোগী",
  Bed: "বেড",
  Date: "তারিখ",
  Session: "সেশন",
  Title: "শিরোনাম",
  Message: "বার্তা",
  Comment: "মন্তব্য",
  Rating: "রেটিং",
  Price: "মূল্য",
  Quantity: "পরিমাণ",
  "Doctor in charge": "দায়িত্বপ্রাপ্ত ডাক্তার",
  "Doctor profile": "ডাক্তারের প্রোফাইল",
  "Patient profile": "রোগীর প্রোফাইল",
  User: "ব্যবহারকারী",
  Appointment: "অ্যাপয়েন্টমেন্ট",
  Payment: "পেমেন্ট",
  Prescription: "প্রেসক্রিপশন",
  Report: "রিপোর্ট",
  Test: "পরীক্ষা",
  Order: "অর্ডার",
  Plan: "প্ল্যান",
  Medicine: "ওষুধ",
  Invoice: "ইনভয়েস",
  Notification: "নোটিফিকেশন",
  Request: "অনুরোধ",
  Ward: "ওয়ার্ড",
  Leave: "ছুটি",
  Admission: "ভর্তি",
  "Current admission": "বর্তমান ভর্তি",
  "Waitlist entry": "অপেক্ষমাণ তালিকার এন্ট্রি",
}

const field = (name: string) => FIELDS[name] ?? FIELDS[name.charAt(0).toUpperCase() + name.slice(1)] ?? name

/** Whole messages, exactly as the API or the forms send them. */
const EXACT: Record<string, string> = {
  // sign-in and accounts
  "Invalid email or password": "ইমেইল বা পাসওয়ার্ড সঠিক নয়",
  "Email not verified": "ইমেইল যাচাই করা হয়নি",
  "User is blocked": "এই অ্যাকাউন্টটি বন্ধ করা হয়েছে",
  "User is deleted": "এই অ্যাকাউন্টটি মুছে ফেলা হয়েছে",
  "This account no longer exists.": "এই অ্যাকাউন্টটি আর নেই।",
  "User with this email already exists": "এই ইমেইলে ইতিমধ্যে একটি অ্যাকাউন্ট আছে",
  "Your session has ended. Please log in again.": "আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।",
  "Your login has expired. Please log in again.": "আপনার লগইনের মেয়াদ শেষ। আবার লগইন করুন।",
  "Invalid session token": "সেশন সঠিক নয়। আবার লগইন করুন।",
  "You don't have permission to do this.": "এটি করার অনুমতি আপনার নেই।",
  "Enter a valid email address": "সঠিক ইমেইল ঠিকানা লিখুন",
  "Invalid email address": "সঠিক ইমেইল ঠিকানা লিখুন",
  "Password needs a lowercase letter": "পাসওয়ার্ডে একটি ছোট হাতের অক্ষর দরকার",
  "Password needs an uppercase letter": "পাসওয়ার্ডে একটি বড় হাতের অক্ষর দরকার",
  "Password needs a number": "পাসওয়ার্ডে একটি সংখ্যা দরকার",
  "Gender must be either MALE or FEMALE": "লিঙ্গ বেছে নিন",
  "At least one specialty is required": "অন্তত একটি বিভাগ বেছে নিন",
  "Please select a valid specialty": "একটি সঠিক বিভাগ বেছে নিন",
  "Pick a session date": "সেশনের তারিখ বেছে নিন",
  "Pick a session time": "সেশনের সময় বেছে নিন",
  "Pick an admin or staff role": "অ্যাডমিন বা স্টাফের ভূমিকা বেছে নিন",
  "Pick an admin or staff role.": "অ্যাডমিন বা স্টাফের ভূমিকা বেছে নিন।",

  // rate limits
  "Too many sign-in attempts. Please wait 15 minutes and try again.": "অনেকবার লগইনের চেষ্টা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।",
  "Too many attempts. Please wait 15 minutes and try again.": "অনেকবার চেষ্টা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।",
  // double-click protection
  "This request is already being processed. Please wait a moment.": "অনুরোধটি এখনো প্রক্রিয়া করা হচ্ছে। একটু অপেক্ষা করুন।",
  "This request key was already used for a different request.": "এই অনুরোধটি আগেই অন্যভাবে পাঠানো হয়েছে। পেজটি রিলোড করে আবার চেষ্টা করুন।",
  "Too many sign-up attempts. Please try again later.": "অনেকবার সাইন-আপের চেষ্টা হয়েছে। পরে আবার চেষ্টা করুন।",
  "Too many requests. Please slow down.": "অনেক বেশি অনুরোধ। একটু ধীরে করুন।",
  "You've made a lot of bookings in a short time. Please wait a while and try again.": "অল্প সময়ে অনেক বুকিং হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
  "Too many payment attempts. Please wait a few minutes and try again.": "অনেকবার পেমেন্টের চেষ্টা হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন।",
  "Too many uploads. Please wait a while and try again.": "অনেক বেশি আপলোড। কিছুক্ষণ পর আবার চেষ্টা করুন।",
  "You've sent several requests already. Please wait a while and try again.": "আপনি ইতিমধ্যে কয়েকটি অনুরোধ পাঠিয়েছেন। কিছুক্ষণ পর আবার চেষ্টা করুন।",
  "You've sent several messages already. Please wait an hour and try again.": "আপনি ইতিমধ্যে কয়েকটি বার্তা পাঠিয়েছেন। এক ঘণ্টা পর আবার চেষ্টা করুন।",

  // booking and visits
  "This session is fully booked. Please pick another session.": "এই সেশন পূর্ণ। অন্য একটি সেশন বেছে নিন।",
  "That session is fully booked. Please pick another one.": "সেই সেশন পূর্ণ। অন্য একটি বেছে নিন।",
  "This session has already ended. Please pick a later session.": "এই সেশন শেষ হয়ে গেছে। পরের একটি সেশন বেছে নিন।",
  "This session hasn't started yet.": "এই সেশন এখনও শুরু হয়নি।",
  "The doctor is on leave that day. Please pick another session.": "ওই দিন ডাক্তার ছুটিতে আছেন। অন্য একটি সেশন বেছে নিন।",
  "This is not your appointment": "এটি আপনার অ্যাপয়েন্টমেন্ট নয়",
  "You can only cancel an appointment that hasn't started yet.": "শুধু শুরু না হওয়া অ্যাপয়েন্টমেন্ট বাতিল করা যায়।",
  "Only upcoming visits can be moved.": "শুধু আসন্ন ভিজিট সরানো যায়।",
  "This visit was marked as missed. Please book a new one.": "এই ভিজিটটি মিস হিসেবে চিহ্নিত। নতুন একটি বুক করুন।",
  "Your visit is already in this session. Pick a different one.": "আপনার ভিজিট এই সেশনেই আছে। অন্য একটি বেছে নিন।",
  "This person has an upcoming visit. Cancel it first, then remove them.": "এই ব্যক্তির একটি আসন্ন ভিজিট আছে। আগে সেটি বাতিল করুন, তারপর সরান।",

  // payments
  "This payment was refunded. Please contact the clinic.": "এই পেমেন্ট ফেরত দেওয়া হয়েছে। ক্লিনিকে যোগাযোগ করুন।",
  "This payment was refunded. Please contact the clinic to pay again.": "এই পেমেন্ট ফেরত দেওয়া হয়েছে। আবার পরিশোধ করতে ক্লিনিকে যোগাযোগ করুন।",
  "An invoice is available once the appointment is paid": "অ্যাপয়েন্টমেন্ট পরিশোধের পর ইনভয়েস পাওয়া যাবে",
  "Invalid checkout session": "পেমেন্ট সেশন সঠিক নয়",

  // reviews and records
  "You can only review after payment is done": "পেমেন্টের পরই রিভিউ দেওয়া যায়",
  "You can only review for your own appointments": "শুধু নিজের অ্যাপয়েন্টমেন্টের রিভিউ দেওয়া যায়",
  "You have already reviewed for this appointment. You can update your review instead.": "এই অ্যাপয়েন্টমেন্টের রিভিউ আপনি আগেই দিয়েছেন। চাইলে সেটি হালনাগাদ করুন।",
  "This prescription has no PDF": "এই প্রেসক্রিপশনের কোনো PDF নেই",
  "This report's file can't be opened": "এই রিপোর্টের ফাইল খোলা যাচ্ছে না",
  "You already have an open request for this plan. The clinic will contact you.": "এই প্ল্যানের জন্য আপনার একটি অনুরোধ খোলা আছে। ক্লিনিক আপনার সঙ্গে যোগাযোগ করবে।",
  "This plan isn't available any more.": "এই প্ল্যান আর পাওয়া যাচ্ছে না।",

  // waitlist
  "You're already on the waitlist for this session.": "এই সেশনের অপেক্ষমাণ তালিকায় আপনি আগেই আছেন।",
  "This session still has free serials. Book one instead.": "এই সেশনে এখনও খালি সিরিয়াল আছে। একটি বুক করুন।",
  "There's already a booked visit in this session.": "এই সেশনে ইতিমধ্যে একটি বুক করা ভিজিট আছে।",

  // leave
  "Leave can't start in the past.": "ছুটি অতীতের তারিখ থেকে শুরু হতে পারে না।",
  "The last day can't be before the first day.": "শেষ দিন প্রথম দিনের আগে হতে পারে না।",
  "Enter valid dates.": "সঠিক তারিখ লিখুন।",

  // wards and admissions
  "That bed isn't free any more. Pick another one.": "সেই বেড আর খালি নেই। অন্য একটি বেছে নিন।",
  "This bed has a patient. Discharge or move them first.": "এই বেডে রোগী আছেন। আগে ডিসচার্জ করুন বা সরান।",
  "This patient is already admitted.": "এই রোগী ইতিমধ্যে ভর্তি আছেন।",
  "This patient was already discharged.": "এই রোগী ইতিমধ্যে ডিসচার্জ হয়েছেন।",
  "Only the doctor in charge can discharge this patient.": "শুধু দায়িত্বপ্রাপ্ত ডাক্তার এই রোগীকে ডিসচার্জ করতে পারেন।",
  "A ward with this name already exists.": "এই নামে একটি ওয়ার্ড আগেই আছে।",
  "This ward already has a bed with that label.": "এই ওয়ার্ডে ওই নামে একটি বেড আগেই আছে।",
  "A bed is occupied by admitting a patient to it.": "রোগী ভর্তি করলেই বেড ভরা হিসেবে দেখায়।",
  "Discharge or move the patients in this ward before closing it.": "ওয়ার্ড বন্ধ করার আগে রোগীদের ডিসচার্জ করুন বা সরান।",
  "The patient is already in this bed.": "রোগী ইতিমধ্যে এই বেডে আছেন।",
  "The summary is ready once the patient is discharged.": "রোগী ডিসচার্জ হলে সারাংশ পাওয়া যাবে।",
  "The discharge summary isn't available right now. Please try again shortly.": "ডিসচার্জ সারাংশ এই মুহূর্তে পাওয়া যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।",

  // general
  "Internal Server Error": "সার্ভারে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  "Something went wrong. Please try again.": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  "The request is too large.": "অনুরোধটি অনেক বড়।",
  "The request body is not valid JSON.": "অনুরোধের তথ্য সঠিক নয়।",
  "The request data is not valid JSON.": "অনুরোধের তথ্য সঠিক নয়।",
  "Network Error": "সার্ভারে পৌঁছানো যাচ্ছে না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।",
}

const num = (n: string) => n.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)])

/** Common shapes of messages, with the field name and numbers filled in. */
const PATTERNS: [RegExp, (...m: string[]) => string][] = [
  [/^(.+) must be at least (\d+) characters?\.?$/, (f, n) => `${field(f)} কমপক্ষে ${num(n)} অক্ষরের হতে হবে`],
  [/^(.+) must be at most (\d+) characters?\.?$/, (f, n) => `${field(f)} সর্বোচ্চ ${num(n)} অক্ষরের হতে পারে`],
  [/^(.+) must be less than (\d+) characters?\.?$/, (f, n) => `${field(f)} ${num(n)} অক্ষরের কম হতে হবে`],
  [/^(.+) must be (\d+)-(\d+) characters\.?$/, (f, a, b) => `${field(f)} ${num(a)}–${num(b)} অক্ষরের হতে হবে`],
  [/^(.+) is required\.?$/, (f) => `${field(f)} দিতে হবে`],
  [/^(.+) cannot be negative\.?$/, (f) => `${field(f)} ঋণাত্মক হতে পারে না`],
  [/^(.+) can't be negative\.?$/, (f) => `${field(f)} ঋণাত্মক হতে পারে না`],
  [/^(.+) must be a number\.?$/, (f) => `${field(f)} একটি সংখ্যা হতে হবে`],
  [/^(.+) must be an integer\.?$/, (f) => `${field(f)} একটি পূর্ণসংখ্যা হতে হবে`],
  [/^(.+) must be a valid (?:UUID|id|URL)\.?$/i, (f) => `${field(f)} সঠিক নয়`],
  [/^(.+) not found\.?!?$/, (f) => `${field(f)} পাওয়া যায়নি`],
  [
    /^Too many failed sign-in attempts\. Try again in (\d+) minutes?, or reset your password\.$/,
    (n) => `অনেকবার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ${num(n)} মিনিট পর আবার চেষ্টা করুন, অথবা পাসওয়ার্ড রিসেট করুন।`,
  ],
  [/^You can wait for up to (\d+) sessions at a time\. Leave one first\.$/, (n) => `একসঙ্গে সর্বোচ্চ ${num(n)}টি সেশনের জন্য অপেক্ষা করা যায়। আগে একটি থেকে বের হন।`],
  [/^This overlaps a leave from (\S+) to (\S+)\.$/, (a, b) => `এটি ${a} থেকে ${b} পর্যন্ত একটি ছুটির সঙ্গে মিলে যায়।`],
  [/^A leave can be at most (\d+) days\. Add a second leave for longer\.$/, (n) => `একটি ছুটি সর্বোচ্চ ${num(n)} দিনের হতে পারে। বেশি হলে আরেকটি ছুটি যোগ করুন।`],
  [/^Visits can be moved up to (\d+) minutes before your expected time\.$/, (n) => `প্রত্যাশিত সময়ের ${num(n)} মিনিট আগে পর্যন্ত ভিজিট সরানো যায়।`],
  [/^This visit was already moved (\d+) times\. Cancel it and book again instead\.$/, (n) => `এই ভিজিট ইতিমধ্যে ${num(n)} বার সরানো হয়েছে। বাতিল করে আবার বুক করুন।`],
  [/^(You already have|.+ already has) serial #(\d+) in this session\.$/, (who, n) => `${who === "You already have" ? "আপনার" : who.replace(/ already has$/, "-এর")} এই সেশনে ইতিমধ্যে সিরিয়াল #${num(n)} আছে।`],
]

/** The Bangla text for an English error message, or the message unchanged. */
export const localizeError = (message: string, locale: Locale): string => {
  if (locale !== "bn" || !message) return message
  const text = message.trim()
  const exact = EXACT[text]
  if (exact) return exact
  for (const [pattern, build] of PATTERNS) {
    const match = text.match(pattern)
    if (match) return build(...match.slice(1))
  }
  return message
}
