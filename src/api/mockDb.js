import {
  PRIORITY,
  PROFESSIONAL_STATUS,
  REQUEST_STATUS,
  ROLES,
  TICKET_STATUS,
  USER_STATUS,
} from "../utils/constants";

const STORAGE_KEY = "easehire_mock_db_v1";

const seedData = {
  users: [
    {
      id: "usr_admin_1",
      name: "Avery Admin",
      email: "admin@easehire.com",
      password: "password123",
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
      phone: "+1 415 555 0101",
      location: "San Francisco, CA",
      bio: "Platform administrator for EaseHire.",
      createdAt: "2026-01-01T09:00:00.000Z",
    },
    {
      id: "usr_user_1",
      name: "Nina Client",
      email: "user@easehire.com",
      password: "password123",
      role: ROLES.USER,
      status: USER_STATUS.ACTIVE,
      phone: "+1 312 555 0198",
      location: "Chicago, IL",
      bio: "Startup founder looking for trusted professionals.",
      createdAt: "2026-01-14T12:00:00.000Z",
    },
    {
      id: "usr_user_2",
      name: "Morgan Client",
      email: "user2@easehire.com",
      password: "password123",
      role: ROLES.USER,
      status: USER_STATUS.ACTIVE,
      phone: "+1 646 555 0134",
      location: "New York, NY",
      bio: "Product manager managing multiple freelance projects.",
      createdAt: "2026-01-20T17:00:00.000Z",
    },
    {
      id: "usr_pro_1",
      name: "Riya Patel",
      email: "professional@easehire.com",
      password: "password123",
      role: ROLES.PROFESSIONAL,
      status: USER_STATUS.ACTIVE,
      phone: "+1 206 555 0144",
      location: "Seattle, WA",
      bio: "Full-stack professional specializing in React and Spring apps.",
      createdAt: "2026-01-10T10:00:00.000Z",
    },
    {
      id: "usr_pro_2",
      name: "Chris Romero",
      email: "professional2@easehire.com",
      password: "password123",
      role: ROLES.PROFESSIONAL,
      status: USER_STATUS.ACTIVE,
      phone: "+1 305 555 0162",
      location: "Miami, FL",
      bio: "UI/UX and product delivery specialist.",
      createdAt: "2026-01-16T09:40:00.000Z",
    },
    {
      id: "usr_support_1",
      name: "Casey Support",
      email: "support@easehire.com",
      password: "password123",
      role: ROLES.SUPPORT,
      status: USER_STATUS.ACTIVE,
      phone: "+1 720 555 0189",
      location: "Denver, CO",
      bio: "Support specialist helping users resolve platform issues.",
      createdAt: "2026-01-05T11:30:00.000Z",
    },
  ],
  professionals: [
    {
      id: "pro_1",
      userId: "usr_pro_1",
      headline: "Senior Full Stack Engineer",
      about:
        "Builds high-performance web apps and product dashboards with React, Node, and Spring ecosystems.",
      skills: ["React", "JavaScript", "Spring Boot", "SQL", "AWS"],
      hourlyRate: 85,
      rating: 4.8,
      totalJobs: 31,
      completedJobs: 29,
      availability: "AVAILABLE",
      status: PROFESSIONAL_STATUS.APPROVED,
      services: [
        {
          id: "srv_1",
          title: "SaaS Dashboard Development",
          price: 2400,
          description: "End-to-end dashboard implementation with role-based workflows.",
        },
        {
          id: "srv_2",
          title: "API Integration Sprint",
          price: 1400,
          description: "Integrate frontend with REST APIs and optimize loading states.",
        },
      ],
      createdAt: "2026-01-10T10:00:00.000Z",
      updatedAt: "2026-02-21T16:00:00.000Z",
    },
    {
      id: "pro_2",
      userId: "usr_pro_2",
      headline: "Product Designer & Frontend Specialist",
      about:
        "Designs modern UX systems and translates them to production-grade frontend implementations.",
      skills: ["Figma", "React", "Design Systems", "Accessibility"],
      hourlyRate: 72,
      rating: 4.5,
      totalJobs: 18,
      completedJobs: 16,
      availability: "LIMITED",
      status: PROFESSIONAL_STATUS.PENDING,
      services: [
        {
          id: "srv_3",
          title: "UI Revamp Package",
          price: 1800,
          description: "Complete redesign for web product with responsive implementation.",
        },
      ],
      createdAt: "2026-01-17T10:00:00.000Z",
      updatedAt: "2026-02-17T09:20:00.000Z",
    },
  ],
  requests: [
    {
      id: "req_1",
      userId: "usr_user_1",
      professionalId: "pro_1",
      title: "Build Hiring Dashboard",
      description: "Need a hiring dashboard with request status tracking and analytics cards.",
      budget: 3200,
      timeline: "3 weeks",
      status: REQUEST_STATUS.PENDING,
      reviewId: null,
      createdAt: "2026-02-21T14:00:00.000Z",
      updatedAt: "2026-02-21T14:00:00.000Z",
    },
    {
      id: "req_2",
      userId: "usr_user_1",
      professionalId: "pro_1",
      title: "Landing Page Optimization",
      description: "Improve conversion-focused landing page with A/B-ready sections.",
      budget: 1500,
      timeline: "10 days",
      status: REQUEST_STATUS.ACCEPTED,
      reviewId: null,
      createdAt: "2026-02-14T10:00:00.000Z",
      updatedAt: "2026-02-15T09:30:00.000Z",
    },
    {
      id: "req_3",
      userId: "usr_user_2",
      professionalId: "pro_1",
      title: "Analytics Integration",
      description: "Integrate Mixpanel and custom dashboard metrics.",
      budget: 2100,
      timeline: "2 weeks",
      status: REQUEST_STATUS.COMPLETED,
      reviewId: "rev_1",
      createdAt: "2026-01-30T11:10:00.000Z",
      updatedAt: "2026-02-13T18:40:00.000Z",
    },
  ],
  tickets: [
    {
      id: "tic_1",
      userId: "usr_user_1",
      subject: "Payment receipt issue",
      description: "Could not download receipt for completed request req_3.",
      priority: PRIORITY.HIGH,
      status: TICKET_STATUS.OPEN,
      assignedTo: "usr_support_1",
      createdAt: "2026-02-22T08:30:00.000Z",
      updatedAt: "2026-02-22T08:30:00.000Z",
    },
    {
      id: "tic_2",
      userId: "usr_pro_1",
      subject: "Profile verification delay",
      description: "Please review profile badge status for enterprise visibility.",
      priority: PRIORITY.MEDIUM,
      status: TICKET_STATUS.IN_PROGRESS,
      assignedTo: "usr_support_1",
      createdAt: "2026-02-20T12:20:00.000Z",
      updatedAt: "2026-02-21T09:00:00.000Z",
    },
  ],
  reviews: [
    {
      id: "rev_1",
      requestId: "req_3",
      professionalId: "pro_1",
      userId: "usr_user_2",
      rating: 5,
      comment: "Excellent communication and delivery quality.",
      createdAt: "2026-02-13T19:30:00.000Z",
    },
  ],
};

let memoryDb = clone(seedData);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function getStorage() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
}

function ensureShape(db) {
  return {
    users: Array.isArray(db?.users) ? db.users : clone(seedData.users),
    professionals: Array.isArray(db?.professionals) ? db.professionals : clone(seedData.professionals),
    requests: Array.isArray(db?.requests) ? db.requests : clone(seedData.requests),
    tickets: Array.isArray(db?.tickets) ? db.tickets : clone(seedData.tickets),
    reviews: Array.isArray(db?.reviews) ? db.reviews : clone(seedData.reviews),
  };
}

export function readDb() {
  const storage = getStorage();
  if (!storage) {
    return clone(memoryDb);
  }

  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    storage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return clone(seedData);
  }

  try {
    return ensureShape(JSON.parse(raw));
  } catch (error) {
    storage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return clone(seedData);
  }
}

export function writeDb(nextDb) {
  const safeDb = ensureShape(nextDb);
  memoryDb = clone(safeDb);

  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEY, JSON.stringify(safeDb));
  }
}

export function withDb(updater) {
  const db = readDb();
  const result = updater(db);
  writeDb(db);
  return result;
}

export function resetDb() {
  writeDb(seedData);
}

export function generateId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
