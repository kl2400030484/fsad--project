import { createApiError, simulateRequest } from "./mockApi";
import { readDb, withDb, generateId } from "./mockDb";
import { PROFESSIONAL_STATUS, REQUEST_STATUS, USER_STATUS } from "../utils/constants";

function toProfessionalView(professional, db) {
  const user = db.users.find((entry) => entry.id === professional.userId);
  const reviews = db.reviews.filter((review) => review.professionalId === professional.id);
  const rating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : professional.rating || 0;

  return {
    ...professional,
    userName: user?.name || "Unknown Professional",
    email: user?.email || "",
    phone: user?.phone || "",
    location: user?.location || "",
    bio: user?.bio || "",
    userStatus: user?.status || USER_STATUS.ACTIVE,
    rating: Number(rating.toFixed(1)),
    reviewsCount: reviews.length,
  };
}

function recalculateProfessionalMetrics(db, professionalId) {
  const professional = db.professionals.find((entry) => entry.id === professionalId);
  if (!professional) {
    return;
  }

  const requests = db.requests.filter((request) => request.professionalId === professionalId);
  const reviews = db.reviews.filter((review) => review.professionalId === professionalId);
  const completedCount = requests.filter((request) => request.status === REQUEST_STATUS.COMPLETED).length;

  professional.totalJobs = requests.length;
  professional.completedJobs = completedCount;
  professional.rating =
    reviews.length > 0 ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)) : 0;
  professional.updatedAt = new Date().toISOString();
}

export function getProfessionals(filters = {}) {
  return simulateRequest(() => {
    const db = readDb();
    const normalizedQuery = String(filters.query || "").trim().toLowerCase();
    const normalizedSkill = String(filters.skill || "").trim().toLowerCase();

    return db.professionals
      .map((professional) => toProfessionalView(professional, db))
      .filter((professional) => {
        if (!filters.includeAll) {
          if (professional.status !== PROFESSIONAL_STATUS.APPROVED) {
            return false;
          }
          if (professional.userStatus === USER_STATUS.BLOCKED) {
            return false;
          }
        }

        if (normalizedQuery) {
          const haystack = [
            professional.userName,
            professional.headline,
            professional.about,
            professional.skills.join(" "),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(normalizedQuery)) {
            return false;
          }
        }

        if (normalizedSkill) {
          const hasSkill = professional.skills.some((skill) => skill.toLowerCase().includes(normalizedSkill));
          if (!hasSkill) {
            return false;
          }
        }

        if (filters.minRate && professional.hourlyRate < Number(filters.minRate)) {
          return false;
        }

        if (filters.maxRate && professional.hourlyRate > Number(filters.maxRate)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => b.rating - a.rating);
  }, 500);
}

export function getProfessionalById(professionalId) {
  return simulateRequest(() => {
    const db = readDb();
    const professional = db.professionals.find((entry) => entry.id === professionalId);
    if (!professional) {
      throw createApiError("Professional not found.", 404);
    }
    return toProfessionalView(professional, db);
  }, 520);
}

export function getProfessionalByUserId(userId) {
  return simulateRequest(() => {
    const db = readDb();
    const professional = db.professionals.find((entry) => entry.userId === userId);
    if (!professional) {
      throw createApiError("Professional profile not found.", 404);
    }
    return toProfessionalView(professional, db);
  }, 500);
}

export function updateProfessionalProfile(userId, updates) {
  return simulateRequest(() => {
    let updatedProfile = null;
    withDb((db) => {
      const professional = db.professionals.find((entry) => entry.userId === userId);
      const user = db.users.find((entry) => entry.id === userId);

      if (!professional || !user) {
        throw createApiError("Professional profile not found.", 404);
      }

      professional.headline = updates.headline ?? professional.headline;
      professional.about = updates.about ?? professional.about;
      professional.hourlyRate = updates.hourlyRate ? Number(updates.hourlyRate) : professional.hourlyRate;
      professional.availability = updates.availability ?? professional.availability;
      professional.skills = Array.isArray(updates.skills)
        ? updates.skills.filter(Boolean)
        : String(updates.skills || "")
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean);
      professional.updatedAt = new Date().toISOString();

      user.name = updates.name ?? user.name;
      user.location = updates.location ?? user.location;
      user.phone = updates.phone ?? user.phone;
      user.bio = updates.bio ?? user.bio;
      user.updatedAt = new Date().toISOString();

      updatedProfile = toProfessionalView(professional, db);
    });
    return updatedProfile;
  }, 550);
}

export function saveProfessionalService(userId, servicePayload) {
  return simulateRequest(() => {
    let services = [];
    withDb((db) => {
      const professional = db.professionals.find((entry) => entry.userId === userId);
      if (!professional) {
        throw createApiError("Professional profile not found.", 404);
      }

      const title = String(servicePayload.title || "").trim();
      if (!title) {
        throw createApiError("Service title is required.");
      }

      if (servicePayload.id) {
        const existing = professional.services.find((service) => service.id === servicePayload.id);
        if (!existing) {
          throw createApiError("Service not found.", 404);
        }
        existing.title = title;
        existing.price = Number(servicePayload.price || existing.price || 0);
        existing.description = servicePayload.description ?? existing.description;
      } else {
        professional.services.push({
          id: generateId("srv"),
          title,
          price: Number(servicePayload.price || 0),
          description: String(servicePayload.description || "").trim(),
        });
      }

      professional.updatedAt = new Date().toISOString();
      services = professional.services;
    });
    return services;
  }, 450);
}

export function deleteProfessionalService(userId, serviceId) {
  return simulateRequest(() => {
    let services = [];
    withDb((db) => {
      const professional = db.professionals.find((entry) => entry.userId === userId);
      if (!professional) {
        throw createApiError("Professional profile not found.", 404);
      }

      professional.services = professional.services.filter((service) => service.id !== serviceId);
      professional.updatedAt = new Date().toISOString();
      services = professional.services;
    });
    return services;
  }, 420);
}

export function updateProfessionalStatus(professionalId, status) {
  return simulateRequest(() => {
    if (!Object.values(PROFESSIONAL_STATUS).includes(status)) {
      throw createApiError("Invalid professional status.");
    }

    let updated = null;
    withDb((db) => {
      const professional = db.professionals.find((entry) => entry.id === professionalId);
      if (!professional) {
        throw createApiError("Professional profile not found.", 404);
      }

      professional.status = status;
      professional.updatedAt = new Date().toISOString();

      const user = db.users.find((entry) => entry.id === professional.userId);
      if (user) {
        user.status = status === PROFESSIONAL_STATUS.BLOCKED ? USER_STATUS.BLOCKED : USER_STATUS.ACTIVE;
      }

      updated = toProfessionalView(professional, db);
    });
    return updated;
  }, 480);
}

export function getProfessionalStats(userId) {
  return simulateRequest(() => {
    const db = readDb();
    const professional = db.professionals.find((entry) => entry.userId === userId);
    if (!professional) {
      throw createApiError("Professional profile not found.", 404);
    }

    recalculateProfessionalMetrics(db, professional.id);
    const requests = db.requests.filter((request) => request.professionalId === professional.id);

    const pending = requests.filter((request) => request.status === REQUEST_STATUS.PENDING).length;
    const accepted = requests.filter((request) => request.status === REQUEST_STATUS.ACCEPTED).length;
    const completed = requests.filter((request) => request.status === REQUEST_STATUS.COMPLETED).length;
    const rejected = requests.filter((request) => request.status === REQUEST_STATUS.REJECTED).length;
    const earnings = requests
      .filter((request) => request.status === REQUEST_STATUS.COMPLETED)
      .reduce((sum, request) => sum + Number(request.budget || 0), 0);

    return {
      pending,
      accepted,
      completed,
      rejected,
      total: requests.length,
      earnings,
      rating: professional.rating,
      totalJobs: professional.totalJobs,
      completedJobs: professional.completedJobs,
    };
  }, 520);
}
