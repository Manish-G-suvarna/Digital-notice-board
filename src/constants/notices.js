export const NOTICE_CATEGORIES = [
  'College Announcements',
  'Examination Notices',
  'Events and Workshops',
  'Placement Notifications',
  'Department Notices',
  'General Announcements',
  'Holiday Notices',
];

export const CATEGORY_META = {
  'College Announcements': {
    badge: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 border-brand-200 dark:border-brand-800',
    accent: 'from-brand-500 to-indigo-600',
    short: 'College',
  },
  'Examination Notices': {
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    accent: 'from-rose-500 to-red-600',
    short: 'Exams',
  },
  'Events and Workshops': {
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 border-violet-200 dark:border-violet-800',
    accent: 'from-violet-500 to-purple-600',
    short: 'Events',
  },
  'Placement Notifications': {
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    accent: 'from-emerald-500 to-teal-600',
    short: 'Placements',
  },
  'Department Notices': {
    badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
    accent: 'from-cyan-500 to-blue-600',
    short: 'Department',
  },
  'General Announcements': {
    badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300 border-sky-200 dark:border-sky-800',
    accent: 'from-sky-500 to-blue-600',
    short: 'General',
  },
  'Holiday Notices': {
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    accent: 'from-amber-500 to-orange-600',
    short: 'Holidays',
  },
};

export const PRIORITY_LEVELS = ['High', 'Medium', 'Low'];

export const PRIORITY_META = {
  High: {
    label: 'Urgent / High',
    badge: 'bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-300 border-red-300 dark:border-red-800',
    dot: 'bg-red-500',
    cardBorder: 'border-red-300/90 dark:border-red-800/80 ring-1 ring-red-500/15',
  },
  Medium: {
    label: 'Medium',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    dot: 'bg-amber-500',
    cardBorder: 'border-slate-200 dark:border-slate-800',
  },
  Low: {
    label: 'Normal / Low',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dot: 'bg-emerald-500',
    cardBorder: 'border-slate-200 dark:border-slate-800',
  },
};

export const NOTICE_STATUSES = ['Active', 'Expired'];

export const DEPARTMENTS = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Artificial Intelligence & Data Science (AI&DS)',
  'Administration / Central Office',
];

export const COLLEGE_INFO = {
  collegeName: 'Institute of Engineering & Technology',
  departmentName: 'Department of Computer Science & Engineering',
  semesterTag: '5th Semester B.E. / B.Tech CSE Project',
  email: 'notices.cse@college.edu',
  supportEmail: 'support.noticeboard@college.edu',
  phone: '+91 (080) 2645-7890',
  address: 'Academic Block A, 2nd Floor, University Campus, Bengaluru - 560001',
  officeHours: 'Mon – Sat, 9:00 AM – 5:00 PM',
};
