import { createApiError, simulateRequest } from "./mockApi";
import { readDb, withDb } from "./mockDb";
import { ROLES, USER_STATUS } from "../utils/constants";

function toPublicUser(user) {
  if (!user) {
    return null;
  }
  const { password, ...safeUser } = user;
  return safeUser;
}

export function getProfile(userId) {
  return simulateRequest(() => {
    if (!userId) {
      throw createApiError("User id is required.");
    }

    const db = readDb();
    const user = db.users.find((entry) => entry.id === userId);
    if (!user) {
      throw createApiError("User profile not found.", 404);
    }
    return toPublicUser(user);
  });
}

export function updateProfile(userId, updates) {
  return simulateRequest(() => {
    let updated = null;
    withDb((db) => {
      const user = db.users.find((entry) => entry.id === userId);
      if (!user) {
        throw createApiError("User profile not found.", 404);
      }

      user.name = updates.name ?? user.name;
      user.phone = updates.phone ?? user.phone;
      user.location = updates.location ?? user.location;
      user.bio = updates.bio ?? user.bio;
      user.updatedAt = new Date().toISOString();
      updated = toPublicUser(user);
    });
    return updated;
  }, 550);
}

export function getUsersForAdmin() {
  return simulateRequest(() => {
    const db = readDb();
    return db.users.map((user) => {
      const professional = db.professionals.find((profile) => profile.userId === user.id);
      return {
        ...toPublicUser(user),
        professionalStatus: professional?.status || null,
      };
    });
  }, 520);
}

export function updateUserStatus(userId, status) {
  return simulateRequest(() => {
    if (![USER_STATUS.ACTIVE, USER_STATUS.BLOCKED].includes(status)) {
      throw createApiError("Invalid user status.");
    }

    let updatedUser = null;
    withDb((db) => {
      const user = db.users.find((entry) => entry.id === userId);
      if (!user) {
        throw createApiError("User not found.", 404);
      }

      user.status = status;
      user.updatedAt = new Date().toISOString();

      if (user.role === ROLES.PROFESSIONAL) {
        const professional = db.professionals.find((entry) => entry.userId === user.id);
        if (professional && status === USER_STATUS.BLOCKED) {
          professional.status = "BLOCKED";
          professional.updatedAt = new Date().toISOString();
        }
      }

      updatedUser = toPublicUser(user);
    });
    return updatedUser;
  }, 500);
}
