function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

export const DEMO_NOTICES = [
  {
    id: 'preview-examination-timetable',
    title: 'End-Semester Examination Timetable',
    description:
      'The provisional end-semester examination timetable is available for students. Please review your course slots and contact the department office if you find a discrepancy.',
    category: 'Examination Notices',
    priority: 'High',
    status: 'Active',
    publishedDate: dateOffset(0),
    expiryDate: dateOffset(30),
    createdBy: 'Sample College Administration',
    createdAt: hoursAgo(8),
  },
  {
    id: 'preview-placement-registration',
    title: 'Placement Drive Registration Open',
    description:
      'Eligible students can register for the upcoming campus placement drive through the placement cell. Review the eligibility criteria before submitting your application.',
    category: 'Placement Notifications',
    priority: 'High',
    status: 'Active',
    publishedDate: dateOffset(-1),
    expiryDate: dateOffset(21),
    createdBy: 'Sample College Administration',
    createdAt: hoursAgo(20),
  },
  {
    id: 'preview-technical-workshop',
    title: 'Technical Workshop: Building Web Applications',
    description:
      'Join the department workshop on modern web application development. Seats are limited; students should register with their class coordinator.',
    category: 'Events and Workshops',
    priority: 'Medium',
    status: 'Active',
    publishedDate: dateOffset(-3),
    expiryDate: dateOffset(14),
    createdBy: 'Sample College Administration',
    createdAt: hoursAgo(72),
  },
  {
    id: 'preview-library-hours',
    title: 'Updated Central Library Hours',
    description:
      'The central library will remain open until 8:00 PM on weekdays during the examination preparation period. Please carry your student identification card.',
    category: 'College Announcements',
    priority: 'Low',
    status: 'Active',
    publishedDate: dateOffset(-8),
    expiryDate: dateOffset(20),
    createdBy: 'Sample College Administration',
    createdAt: hoursAgo(8 * 24),
  },
  {
    id: 'preview-project-review',
    title: 'Final-Year Project Review Schedule',
    description:
      'Project review slots have been shared with department coordinators. Students should confirm their assigned time and bring the latest project documentation.',
    category: 'Department Notices',
    priority: 'Medium',
    status: 'Active',
    publishedDate: dateOffset(-5),
    expiryDate: dateOffset(10),
    createdBy: 'Sample College Administration',
    createdAt: hoursAgo(5 * 24),
  },
];
