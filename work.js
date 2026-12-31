/**
 * ============================================================
 *  আপনার পোর্টফোলিওর সব তথ্য ও কাজ — শুধু এই ১টা ফাইলই এডিট করবেন!
 * ============================================================
 *  নতুন ভিডিও বা ছবি যোগ করতে নিচের `works` লিস্টে শুধু ১ লাইন বসান:
 *
 *  { category: "Video Edit", title: "আমার নতুন রিলস", media: "https://youtu.be/XXXX" },
 *
 *  সাপোর্টেড লিংক (নিজে থেকেই চিনে নেবে!):
 *  - YouTube / YouTube Shorts লিংক   (সবচেয়ে ভালো ও ফাস্ট)
 *  - Google Drive শেয়ার লিংক          (Anyone with the link → Viewer)
 *  - সরাসরি MP4 ফাইল                 (যেমন: "videos/reel1.mp4")
 *  - ছবির লিংক বা ফাইল               (যেমন: "images/poster1.jpg" বা https://...)
 *
 *  ক্যাটাগরি অপশন:
 *  "Web Dev" | "WordPress" | "Graphics" | "Video Edit" | "Motion" | "Meta Ads"
 * ============================================================
 */

window.PORTFOLIO_PROFILE = {
  brand: "YASIN",
  name: "Md Yasin Hasan",
  initials: "MYH",
  role: "Full Stack Web Developer & Creative Specialist",
  badge: "নতুন প্রজেক্টের জন্য উপলব্ধ",
  tagline: "Clean Code • Fast Performance • Cinematic Edits • Results Driven",
  bio: "আমি আধুনিক ও রেসপন্সিভ ওয়েবসাইট তৈরির পাশাপাশি WordPress, Graphic Design, Video Editing, Motion Graphics এবং Meta Ads মার্কেটিং নিয়ে কাজ করি।",
  phone: "01624469705",
  email: "mdyasinhasan234@gmail.com", // ভুল থাকলে ঠিক করে নিন
  location: "লক্ষ্মীপুর, চট্টগ্রাম বিভাগ, বাংলাদেশ",
  shortLocation: "লক্ষ্মীপুর, বাংলাদেশ",
  github: "https://github.com/mdyasinhasan234-web",

  // প্রোফাইল ছবি ও লোগো (images/ ফোল্ডারে রেখে নাম দিন, অথবা সরাসরি লিংক বসান)
  profileImg: "", // উদাহরণ: "images/profile.jpg"
  logoImg: "",    // উদাহরণ: "images/logo.png"

  // Admin Panel পাসওয়ার্ডের SHA-256 হ্যাশ (ডিফল্ট পাসওয়ার্ড বদলাতে Admin → পাসওয়ার্ড ব্যবহার করুন)
  adminPassHash: "698b1ab9968e5b32824e153b3a13f897939a516042e4adddd22d1a26e763a814",

  stats: [
    { value: "৬+", label: "ক্রিয়েটিভ ও টেক স্কিল" },
    { value: "HD / 4K", label: "ভিডিও এক্সপোর্ট" },
    { value: "২৪/৭", label: "WhatsApp সাপোর্ট" },
  ],
};

// ✅ শুধু এই লিস্টে কাজ যোগ করুন — ১ লাইনে!
// media খালি ("") থাকলে সুন্দর প্রিভিউ কার্ড দেখাবে; লিংক বসালেই ভিডিও/ছবি চলবে।
window.PORTFOLIO_WORKS = [
  {
    category: "Video Edit",
    title: "Nafees Salim — ভিডিও এডিট (Premiere Pro)",
    media: "", // আপনার YouTube / Drive / MP4 লিংক বসান, যেমন: "https://youtu.be/XXXX"
  },
  {
    category: "Video Edit",
    title: "শর্ট-ফর্ম রিলস ও YouTube Shorts এডিট",
    media: "",
  },
  {
    category: "Graphics",
    title: "ব্র্যান্ড লোগো ও সোশ্যাল মিডিয়া পোস্টার ডিজাইন",
    media: "", // যেমন: "images/poster.jpg" বা ছবির লিংক
  },
  {
    category: "Web Dev",
    title: "মডার্ন রেসপন্সিভ বিজনেস ও পোর্টফোলিও ওয়েবসাইট",
    media: "",
  },
  {
    category: "WordPress",
    title: "WooCommerce ই-কমার্স স্টোর ও ল্যান্ডিং পেজ",
    media: "",
  },
  {
    category: "Motion",
    title: "After Effects ইন্ট্রো ও মোশন অ্যানিমেশন",
    media: "",
  },
  {
    category: "Meta Ads",
    title: "টার্গেটেড Meta Ads ক্যাম্পেইন ও Pixel সেটআপ",
    media: "",
  },
];

// আপনার সার্ভিস / দক্ষতা কার্ডসমূহ
window.PORTFOLIO_SERVICES = [
  {
    icon: "fa-solid fa-code",
    accent: "emerald",
    title: "Web Development",
    desc: "HTML, CSS, JavaScript, Git ও GitHub দিয়ে দ্রুত ও মোবাইল-ফ্রেন্ডলি ওয়েবসাইট তৈরি।",
  },
  {
    icon: "fa-brands fa-wordpress",
    accent: "teal",
    title: "WordPress",
    desc: "Elementor, WooCommerce ও Flatsome থিম দিয়ে পূর্ণাঙ্গ বিজনেস ও ই-কমার্স সাইট।",
  },
  {
    icon: "fa-solid fa-pen-nib",
    accent: "gold",
    title: "Graphic Design",
    desc: "Photoshop, Illustrator ও Figma দিয়ে ব্র্যান্ডিং, লোগো, থাম্বনেইল ও ব্যানার ডিজাইন।",
  },
  {
    icon: "fa-solid fa-clapperboard",
    accent: "amber",
    title: "Video Editing",
    desc: "Adobe Premiere Pro দিয়ে ক্লিন কাট, স্মুথ পেসিং, রিলস ও স্টোরিটেলিং ভিডিও এডিটিং।",
  },
  {
    icon: "fa-solid fa-wand-magic-sparkles",
    accent: "lime",
    title: "Motion Graphics",
    desc: "Adobe After Effects দিয়ে আকর্ষণীয় অ্যানিমেশন, টাইটেল ইন্ট্রো ও ভিজ্যুয়াল ইফেক্ট।",
  },
  {
    icon: "fa-brands fa-meta",
    accent: "mint",
    title: "Meta Ads & Marketing",
    desc: "Meta Pixel সেটআপ, টার্গেটেড অ্যাড ক্যাম্পেইন ও সেলস বৃদ্ধির মার্কেটিং স্ট্র্যাটেজি।",
  },
];
