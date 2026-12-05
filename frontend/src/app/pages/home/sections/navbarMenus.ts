export type NavAction =
  | { type: "scroll"; href: string }
  | { type: "login" }
  | { type: "register" }
  | { type: "href"; url: string }
  | { type: "notify"; message: string };

export interface MegaMenuItem {
  label: string;
  action: NavAction;
}

export interface MegaMenuSection {
  title?: string;
  items: MegaMenuItem[];
}

export interface MegaMenuColumn {
  sections: MegaMenuSection[];
}

export const NAV_MEGA_MENUS: Record<string, MegaMenuColumn[]> = {
  // 3 columns — Story, Leadership & Impact
  "#about": [
    {
      sections: [
        {
          title: "Our Story & Milestones",
          items: [
            { label: "Founded in 2019 (Noida Garage)", action: { type: "scroll", href: "#about" } },
            { label: "2021: 50,000+ Learners Milestone", action: { type: "scroll", href: "#about" } },
            { label: "2023: ISO 9001:2015 Certified", action: { type: "scroll", href: "#about" } },
            { label: "2026: 2.5 Lakh+ Students Strong", action: { type: "scroll", href: "#about" } },
          ],
        },
        {
          title: "Leadership Team",
          items: [
            { label: "Dr. Ananya Rao (Co-Founder & CEO)", action: { type: "scroll", href: "#about" } },
            { label: "Rohit Malhotra (Academic Head, IIT-B)", action: { type: "scroll", href: "#about" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          items: [
            { label: "Priya Nair (Head of Curriculum, IIT-D)", action: { type: "scroll", href: "#about" } },
            { label: "Arjun Verma (Student Success, NIT)", action: { type: "scroll", href: "#about" } },
            { label: "180+ Expert Faculty Mentors", action: { type: "scroll", href: "#about" } },
            { label: "Dedicated Live Studio Classes", action: { type: "scroll", href: "#about" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Mission & Guidelines",
          items: [
            { label: "2.5L+ Students Mentored Nationwide", action: { type: "scroll", href: "#about" } },
            { label: "14 NEET Top-100 All-India Rankers", action: { type: "scroll", href: "#results" } },
            { label: "Student & Faculty Portal Login", action: { type: "login" } },
            { label: "Create Free Student Account", action: { type: "register" } },
          ],
        },
      ],
    },
  ],

  // 4 columns — Full Exam Programs Catalog (widest menu)
  "#programs": [
    {
      sections: [
        {
          title: "Engineering & Medical",
          items: [
            { label: "JEE Main + Advanced (3,200+ Students)", action: { type: "scroll", href: "#programs" } },
            { label: "NEET UG Medical Track (2,400+ Students)", action: { type: "scroll", href: "#programs" } },
          ],
        },
        {
          title: "PG & Career Launch",
          items: [
            { label: "GATE (CSE / ECE / ME) 1-Year Track", action: { type: "scroll", href: "#programs" } },
            { label: "Campus Placement Prep (3-Month Sprint)", action: { type: "scroll", href: "#programs" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          items: [
            { label: "CUET UG Central Universities (DU & BHU)", action: { type: "scroll", href: "#programs" } },
            { label: "Govt Exams (SSC CGL / Banking / Railways)", action: { type: "scroll", href: "#programs" } },
            { label: "Physics, Chemistry & Maths Daily Sets", action: { type: "scroll", href: "#programs" } },
            { label: "NCERT-First Biology & 50+ Full Mocks", action: { type: "scroll", href: "#programs" } },
            { label: "DSA, Aptitude & Mock Interviews", action: { type: "scroll", href: "#programs" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Batch Tracks & Schedules",
          items: [
            { label: "1-Year & 2-Year Foundation Tracks", action: { type: "scroll", href: "#programs" } },
            { label: "6-Month CUET UG Crash Course", action: { type: "scroll", href: "#programs" } },
            { label: "3-Month Placement Sprint Batch", action: { type: "scroll", href: "#programs" } },
            { label: "18 Active Live Batches Running", action: { type: "scroll", href: "#programs" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Enrollment & Trials",
          items: [
            { label: "Start 3-Day Free Trial (2 Live + 1 Mock)", action: { type: "register" } },
            { label: "Enroll in Upcoming Exam Batch", action: { type: "register" } },
            { label: "15-Day Exam Track Switch Policy", action: { type: "scroll", href: "#faq" } },
            { label: "Sign In to Enrolled Batch Portal", action: { type: "login" } },
          ],
        },
      ],
    },
  ],

  // 3 columns — Study Resources (PDF Notes, Video Lectures, Daily GK GS, PPT, PYQs & More)
  "#study-resources": [
    {
      sections: [
        {
          title: "Notes & Lectures",
          items: [
            { label: "PDF Notes (Chapter-wise NCERT & Coaching)", action: { type: "scroll", href: "#study-resources" } },
            { label: "Video Lectures (Concept & One-Shot HD)", action: { type: "scroll", href: "#study-resources" } },
            { label: "Handwritten Topper Class Notes", action: { type: "scroll", href: "#study-resources" } },
            { label: "Recorded Revision Marathons", action: { type: "scroll", href: "#study-resources" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Daily GK/GS, PPT & PYQs",
          items: [
            { label: "Daily GK & GS Current Affairs Capsules", action: { type: "scroll", href: "#study-resources" } },
            { label: "PPT Lecture Slides & Visual Decks", action: { type: "scroll", href: "#study-resources" } },
            { label: "PYQs — 10-Year Solved Papers (JEE/NEET/GATE)", action: { type: "scroll", href: "#study-resources" } },
            { label: "Static GK, Polity & Science One-Liners", action: { type: "scroll", href: "#study-resources" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Practice & More",
          items: [
            { label: "Formula & Cheat Sheet Handbooks", action: { type: "scroll", href: "#study-resources" } },
            { label: "Daily Practice Problems (DPPs) with Keys", action: { type: "scroll", href: "#study-resources" } },
            { label: "Exam Syllabus & Chapter Weightage", action: { type: "scroll", href: "#study-resources" } },
            { label: "Open Student Resource Library ->", action: { type: "login" } },
          ],
        },
      ],
    },
  ],

  // 3 columns — GCW Platforms & Portals
  "#platforms": [
    {
      sections: [
        {
          title: "Role Portals",
          items: [
            { label: "Student Learning Portal (Classes, Tests, Doubts)", action: { type: "login" } },
            { label: "Faculty Studio (Live Teaching, Upload, Grade)", action: { type: "login" } },
            { label: "Admin Console (Batches, Faculty & Analytics)", action: { type: "login" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Platform Engines",
          items: [
            { label: "Live Interactive Classroom & Recordings", action: { type: "scroll", href: "#platforms" } },
            { label: "All-India CBT Mock Test & Rank Engine", action: { type: "scroll", href: "#platforms" } },
            { label: "24×7 AI Study & Content Assistant", action: { type: "scroll", href: "#platforms" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Cross-Device Access",
          items: [
            { label: "Web Portal (Desktop, Laptop & Tablet)", action: { type: "scroll", href: "#platforms" } },
            { label: "Mobile-Responsive Dashboard", action: { type: "scroll", href: "#platforms" } },
            { label: "Start 3-Day Free Trial Access", action: { type: "register" } },
          ],
        },
      ],
    },
  ],

  // 3 columns — Why Us / Features & Analytics
  "#features": [
    {
      sections: [
        {
          title: "Live & Recorded Learning",
          items: [
            { label: "Daily Live Interactive Classes", action: { type: "scroll", href: "#features" } },
            { label: "Recorded Library (30-Min Upload)", action: { type: "scroll", href: "#features" } },
          ],
        },
        {
          title: "Doubt Resolution",
          items: [
            { label: "24×7 Doubt Portal (6-Hour SLA)", action: { type: "scroll", href: "#features" } },
            { label: "Priority Doubts (<15 Min Elite)", action: { type: "scroll", href: "#pricing" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          items: [
            { label: "Chapter-Wise Bookmarks & Smart Notes", action: { type: "scroll", href: "#features" } },
            { label: "Live Attendance & Progress Tracking", action: { type: "scroll", href: "#features" } },
            { label: "1:1 Mentor Strategy Calls", action: { type: "scroll", href: "#pricing" } },
            { label: "Printed Study Material Delivery", action: { type: "scroll", href: "#pricing" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Testing & Analytics Engine",
          items: [
            { label: "All-India Weekly Proctored Mocks", action: { type: "scroll", href: "#features" } },
            { label: "Benchmarked vs 50,000+ Aspirants", action: { type: "scroll", href: "#features" } },
            { label: "Weak-Area Mapping & Study Plans", action: { type: "scroll", href: "#features" } },
            { label: "Flexible No-Cost EMI (₹1,499/mo)", action: { type: "scroll", href: "#pricing" } },
          ],
        },
      ],
    },
  ],

  // 2 columns — Verified Results & Rankers
  "#results": [
    {
      sections: [
        {
          title: "Top All-India Rankers",
          items: [
            { label: "Arjun Sharma — JEE Adv AIR 47 (IIT-B)", action: { type: "scroll", href: "#results" } },
            { label: "Sneha Reddy — NEET AIR 88 (AIIMS)", action: { type: "scroll", href: "#results" } },
            { label: "Vikram Singh — GATE CSE AIR 15 (NTPC)", action: { type: "scroll", href: "#results" } },
          ],
        },
        {
          title: "2026 Cohort Highlights",
          items: [
            { label: "14 GCW Students in NEET Top 100", action: { type: "scroll", href: "#results" } },
            { label: "22 SSC CGL Departmental Selections", action: { type: "scroll", href: "#results" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Benchmarks & Actions",
          items: [
            { label: "10,000+ Total Student Selections", action: { type: "scroll", href: "#results" } },
            { label: "95% Overall Exam Success Rate", action: { type: "scroll", href: "#results" } },
            { label: "40 Placements at ₹9.2 LPA Average", action: { type: "scroll", href: "#results" } },
            { label: "Take Free All-India Mock Test", action: { type: "register" } },
            { label: "Check Portal Exam Results", action: { type: "login" } },
          ],
        },
      ],
    },
  ],

  // 2 columns — Compact Student Stories
  "#testimonials": [
    {
      sections: [
        {
          title: "Ranker Testimonials",
          items: [
            { label: "Arjun Sharma — 4000s to JEE AIR 47", action: { type: "scroll", href: "#testimonials" } },
            { label: "Sneha Reddy — NEET AIR 88 Journey", action: { type: "scroll", href: "#testimonials" } },
            { label: "Vikram Singh — GATE CSE AIR 15", action: { type: "scroll", href: "#testimonials" } },
            { label: "Ananya Iyer — CUET 99.2%ile (DU)", action: { type: "scroll", href: "#testimonials" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Alumni & Portal",
          items: [
            { label: "Priya Verma — NEET UG AIR 342", action: { type: "register" } },
            { label: "Riya Sharma — First-Attempt Selection", action: { type: "login" } },
            { label: "Start 3-Day Free Trial Today", action: { type: "register" } },
          ],
        },
      ],
    },
  ],

  // 3 columns — Pricing, Features & EMI
  "#pricing": [
    {
      sections: [
        {
          title: "Plans & Billing",
          items: [
            { label: "Starter — ₹999/mo (₹799/mo Yearly)", action: { type: "scroll", href: "#pricing" } },
            { label: "Pro — ₹2,499/mo (₹1,999/mo Yearly)", action: { type: "scroll", href: "#pricing" } },
            { label: "Elite — ₹4,499/mo (₹3,599/mo Yearly)", action: { type: "scroll", href: "#pricing" } },
            { label: "Save 20% with Yearly Billing", action: { type: "scroll", href: "#pricing" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "What's Included",
          items: [
            { label: "Pro: Live Classes + Unlimited Mocks", action: { type: "scroll", href: "#pricing" } },
            { label: "Pro: 24×7 Doubts + Printed Material", action: { type: "scroll", href: "#pricing" } },
            { label: "Elite: All Tracks + Weekly 1:1 Calls", action: { type: "scroll", href: "#pricing" } },
            { label: "Elite: <15 Min Doubts + Rank Guarantee*", action: { type: "scroll", href: "#pricing" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Trials & Scholarships",
          items: [
            { label: "3-Day Free Trial (No Card Needed)", action: { type: "register" } },
            { label: "No-Cost EMI From ₹1,499/month", action: { type: "scroll", href: "#faq" } },
            { label: "Scholarships Up to 60% Off", action: { type: "scroll", href: "#faq" } },
            { label: "View Fee Receipts in Portal", action: { type: "login" } },
          ],
        },
      ],
    },
  ],

  // 2 columns — Compact FAQ & Support
  "#faq": [
    {
      sections: [
        {
          title: "Classes & Trial FAQs",
          items: [
            { label: "Live Classes vs Recorded Lectures", action: { type: "scroll", href: "#faq" } },
            { label: "3-Day Free Trial (2 Live + 1 Mock)", action: { type: "scroll", href: "#faq" } },
            { label: "Missed Class? 30-Min Recording", action: { type: "scroll", href: "#faq" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Rules & Quick Actions",
          items: [
            { label: "15-Day Exam Track Switch Policy", action: { type: "scroll", href: "#faq" } },
            { label: "EMI & Up to 60% Scholarship Test", action: { type: "scroll", href: "#faq" } },
            { label: "Student / Faculty Portal Login", action: { type: "login" } },
          ],
        },
      ],
    },
  ],

  // 3 columns — Careers at GCW & Student Placement
  "#careers": [
    {
      sections: [
        {
          title: "Faculty & Teaching Roles",
          items: [
            { label: "JEE Physics / Chemistry / Maths Faculty", action: { type: "notify", message: "Faculty hiring: Send your CV to support@gcw.in" } },
            { label: "NEET UG Biology Senior Mentors", action: { type: "notify", message: "Mentor hiring: Send your CV to support@gcw.in" } },
            { label: "GATE & Govt Exam Subject Experts", action: { type: "notify", message: "Subject expert roles open via support@gcw.in" } },
          ],
        },
        {
          title: "Academic & Content",
          items: [
            { label: "Curriculum & Mock Test Designers", action: { type: "notify", message: "Curriculum roles open via support@gcw.in" } },
            { label: "24×7 Doubt Resolution Mentors", action: { type: "notify", message: "Doubt mentor applications open via support@gcw.in" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Tech, Studio & Operations",
          items: [
            { label: "EdTech Full-Stack & Analytics Engineers", action: { type: "notify", message: "Engineering roles open via support@gcw.in" } },
            { label: "Live Studio Production & Video Editors", action: { type: "notify", message: "Studio production roles at Sector 62, Noida" } },
            { label: "Dedicated Student Success Managers", action: { type: "notify", message: "Student Success roles open via support@gcw.in" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Student Placement & Culture",
          items: [
            { label: "Campus Placement Prep (3-Month Sprint)", action: { type: "scroll", href: "#programs" } },
            { label: "40 Students Placed at ₹9.2 LPA Avg", action: { type: "scroll", href: "#results" } },
            { label: "Meet Our Leadership & 180+ Faculty", action: { type: "scroll", href: "#about" } },
            { label: "Noida Sector 62 Campus & Contact", action: { type: "scroll", href: "#contact" } },
          ],
        },
      ],
    },
  ],

  // 2 columns — Contact & Support Desk
  "#contact": [
    {
      sections: [
        {
          title: "Reach Out Directly",
          items: [
            { label: "Email: support@gcw.in", action: { type: "href", url: "mailto:support@gcw.in" } },
            { label: "Phone: +91 98765 43210", action: { type: "href", url: "tel:+919876543210" } },
            { label: "Office: Sector 62, Noida, UP — 201301", action: { type: "scroll", href: "#contact" } },
            { label: "Start 3-Day Free Trial & Counseling", action: { type: "register" } },
          ],
        },
      ],
    },
    {
      sections: [
        {
          title: "Support & Grievance Desk",
          items: [
            { label: "Student, Faculty & Admin Portal Login", action: { type: "login" } },
            { label: "Fee EMI & Scholarship Inquiries", action: { type: "scroll", href: "#faq" } },
            { label: "Grievance Redressal & Policies", action: { type: "scroll", href: "#contact" } },
            { label: "Subscribe for Exam Alerts & Tips", action: { type: "scroll", href: "#contact" } },
          ],
        },
      ],
    },
  ],
};
