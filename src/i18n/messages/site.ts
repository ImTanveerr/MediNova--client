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
    },
  },
)
