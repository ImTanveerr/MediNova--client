import { defineMessages } from "../define"

/** Site-wide bits: sidebar, error and not-found pages, live queue page title. */
export const site = defineMessages(
  {
    queue: {
      title: "Live queue",
      titleFor: "Live queue · {name}",
    },
    sidebar: {
      nav: "Dashboard",
      menu: "Navigation menu",
    },
    notFound: {
      title: "Page not found",
      text: "The page you're looking for doesn't exist or has moved.",
      home: "Back to home",
    },
    error: {
      title: "Something went wrong",
      text: "Please try again. If it keeps happening, reload the page.",
      retry: "Try again",
      /** Inside a dashboard: the rest of the dashboard still works. */
      sectionText: "This part of the page couldn't load. The rest of your dashboard still works.",
      backHome: "Back to dashboard home",
      reference: "Reference: {code}",
    },
  },
  {
    queue: {
      title: "লাইভ সারি",
      titleFor: "লাইভ সারি · {name}",
    },
    sidebar: {
      nav: "ড্যাশবোর্ড",
      menu: "নেভিগেশন মেনু",
    },
    notFound: {
      title: "পেজটি পাওয়া যায়নি",
      text: "আপনি যে পেজটি খুঁজছেন সেটি নেই বা সরানো হয়েছে।",
      home: "হোমে ফিরুন",
    },
    error: {
      title: "কিছু একটা সমস্যা হয়েছে",
      text: "আবার চেষ্টা করুন। বারবার হলে পেজটি রিলোড করুন।",
      retry: "আবার চেষ্টা করুন",
      sectionText: "পেজের এই অংশটি লোড হয়নি। ড্যাশবোর্ডের বাকি অংশ ঠিকমতো কাজ করছে।",
      backHome: "ড্যাশবোর্ডের মূল পাতায় ফিরুন",
      reference: "রেফারেন্স: {code}",
    },
  },
)
