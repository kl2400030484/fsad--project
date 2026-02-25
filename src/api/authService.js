import { readDb, withDb, generateId } from "./mockDb";
import { createApiError, simulateRequest } from "./mockApi";
import { PROFESSIONAL_STATUS, ROLES, USER_STATUS } from "../utils/constants";

const TOKEN_KEY = "easehire_token";
const USER_KEY = "easehire_user";

function getStorage() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
}

function toPublicUser(user) {
  if (!user) {
    return null;
  }

  const { password, ...safeUser } = user;
  return safeUser;
}

function createFakeToken(user) {
  return `easehire.${user.role.toLowerCase()}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
}

export function persistSession({ token, user }) {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  storage.setItem(TOKEN_KEY, token);
  storage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredSession() {
  const storage = getStorage();
  if (!storage) {
    return null;
  }

  const token = storage.getItem(TOKEN_KEY);
  const userRaw = storage.getItem(USER_KEY);

  if (!token || !userRaw) {
    return null;
  }

  try {
    return {
      token,
      user: JSON.parse(userRaw),
    };
  } catch (error) {
    storage.removeItem(TOKEN_KEY);
    storage.removeItem(USER_KEY);
    return null;
  }
}

export function updateStoredUser(nextUser) {
  const storage = getStorage();
  if (!storage || !nextUser) {
    return;
  }
  storage.setItem(USER_KEY, JSON.stringify(nextUser));
}

export function clearSession() {
  const storage = getStorage();
  if (!storage) {
    return;
  }
  storage.removeItem(TOKEN_KEY);
  storage.removeItem(USER_KEY);
}

export function login({ email, password, role }) {
  return simulateRequest(() => {
    if (!role) {
      throw createApiError("Please select a role to continue.");
    }

    const db = readDb();
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const user = db.users.find((entry) => {
      if (entry.role !== role) {
        return false;
      }
      if (!normalizedEmail) {
        return true;
      }
      return entry.email.toLowerCase() === normalizedEmail;
    });

    if (!user) {
      throw createApiError("No account found for selected role and email.", 404);
    }

    if (user.status === USER_STATUS.BLOCKED) {
      throw createApiError("Your account is blocked. Contact support.", 403);
    }

    if (password && user.password && password !== user.password) {
      throw createApiError("Invalid password.", 401);
    }

    return {
      token: createFakeToken(user),
      user: toPublicUser(user),
    };
  });
}

export function signup({ name, email, password, role }) {
  return simulateRequest(() => {
    if (!name || !email || !password || !role) {
      throw createApiError("Name, email, password, and role are required.");
    }

    const normalizedEmail = email.trim().toLowerCase();
    let createdUser = null;

    withDb((db) => {
      const exists = db.users.some((entry) => entry.email.toLowerCase() === normalizedEmail);
      if (exists) {
        throw createApiError("An account with this email already exists.", 409);
      }

      createdUser = {
        id: generateId("usr"),
        name: name.trim(),
        email: normalizedEmail,
        password,
        role,
        status: USER_STATUS.ACTIVE,
        phone: "",
        location: "",
        bio: "",
        createdAt: new Date().toISOString(),
      };

      db.users.push(createdUser);

      if (role === ROLES.PROFESSIONAL) {
        db.professionals.push({
          id: generateId("pro"),
          userId: createdUser.id,
          headline: "New Professional",
          about: "",
          skills: [],
          hourlyRate: 50,
          rating: 0,
          totalJobs: 0,
          completedJobs: 0,
          availability: "AVAILABLE",
          status: PROFESSIONAL_STATUS.PENDING,
          services: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    });

    return {
      token: createFakeToken(createdUser),
      user: toPublicUser(createdUser),
    };
  }, 600);
}
