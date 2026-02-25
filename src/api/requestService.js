import { createApiError, simulateRequest } from "./mockApi";
import { generateId, readDb, withDb } from "./mockDb";
import { PROFESSIONAL_STATUS, REQUEST_STATUS } from "../utils/constants";

function enrichRequest(request, db) {
  const user = db.users.find((entry) => entry.id === request.userId);
  const professional = db.professionals.find((entry) => entry.id === request.professionalId);
  const professionalUser = db.users.find((entry) => entry.id === professional?.userId);
  const review = request.reviewId ? db.reviews.find((entry) => entry.id === request.reviewId) : null;

  return {
    ...request,
    userName: user?.name || "Unknown User",
    userEmail: user?.email || "",
    professionalName: professionalUser?.name || "Unknown Professional",
    professionalHeadline: professional?.headline || "",
    review,
  };
}

function recalcProfessionalMetrics(db, professionalId) {
  const professional = db.professionals.find((entry) => entry.id === professionalId);
  if (!professional) {
    return;
  }

  const requests = db.requests.filter((entry) => entry.professionalId === professionalId);
  const completed = requests.filter((entry) => entry.status === REQUEST_STATUS.COMPLETED).length;
  const reviews = db.reviews.filter((entry) => entry.professionalId === professionalId);

  professional.totalJobs = requests.length;
  professional.completedJobs = completed;
  professional.rating =
    reviews.length > 0 ? Number((reviews.reduce((sum, entry) => sum + entry.rating, 0) / reviews.length).toFixed(1)) : 0;
  professional.updatedAt = new Date().toISOString();
}

export function sendHireRequest(payload) {
  return simulateRequest(() => {
    const { userId, professionalId, title, description, budget, timeline } = payload || {};
    if (!userId || !professionalId || !title || !description || !budget || !timeline) {
      throw createApiError("All request fields are required.");
    }

    let created = null;
    withDb((db) => {
      const user = db.users.find((entry) => entry.id === userId);
      const professional = db.professionals.find((entry) => entry.id === professionalId);

      if (!user) {
        throw createApiError("Client account not found.", 404);
      }
      if (!professional) {
        throw createApiError("Professional profile not found.", 404);
      }
      if (professional.status !== PROFESSIONAL_STATUS.APPROVED) {
        throw createApiError("This professional is not available for hire right now.");
      }

      const now = new Date().toISOString();
      created = {
        id: generateId("req"),
        userId,
        professionalId,
        title: title.trim(),
        description: description.trim(),
        budget: Number(budget),
        timeline: String(timeline).trim(),
        status: REQUEST_STATUS.PENDING,
        reviewId: null,
        createdAt: now,
        updatedAt: now,
      };

      db.requests.push(created);
      recalcProfessionalMetrics(db, professionalId);
    });

    const db = readDb();
    return enrichRequest(created, db);
  }, 600);
}

export function getMyRequests(userId) {
  return simulateRequest(() => {
    const db = readDb();
    return db.requests
      .filter((request) => request.userId === userId)
      .map((request) => enrichRequest(request, db))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, 500);
}

export function getRequestsForProfessional(userId) {
  return simulateRequest(() => {
    const db = readDb();
    const professional = db.professionals.find((entry) => entry.userId === userId);
    if (!professional) {
      throw createApiError("Professional profile not found.", 404);
    }

    return db.requests
      .filter((request) => request.professionalId === professional.id)
      .map((request) => enrichRequest(request, db))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, 530);
}

export function getMyJobs(userId) {
  return simulateRequest(() => {
    const db = readDb();
    const professional = db.professionals.find((entry) => entry.userId === userId);
    if (!professional) {
      throw createApiError("Professional profile not found.", 404);
    }

    return db.requests
      .filter(
        (request) =>
          request.professionalId === professional.id &&
          [REQUEST_STATUS.ACCEPTED, REQUEST_STATUS.COMPLETED].includes(request.status)
      )
      .map((request) => enrichRequest(request, db))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, 520);
}

export function updateRequestStatus(requestId, status) {
  return simulateRequest(() => {
    if (!Object.values(REQUEST_STATUS).includes(status)) {
      throw createApiError("Invalid request status.");
    }

    let updated = null;
    withDb((db) => {
      const request = db.requests.find((entry) => entry.id === requestId);
      if (!request) {
        throw createApiError("Request not found.", 404);
      }

      request.status = status;
      request.updatedAt = new Date().toISOString();
      recalcProfessionalMetrics(db, request.professionalId);
      updated = request;
    });

    const db = readDb();
    return enrichRequest(updated, db);
  }, 520);
}

export function markRequestCompleted(requestId, userId) {
  return simulateRequest(() => {
    let updated = null;
    withDb((db) => {
      const request = db.requests.find((entry) => entry.id === requestId);
      if (!request || request.userId !== userId) {
        throw createApiError("Request not found.", 404);
      }
      if (request.status !== REQUEST_STATUS.ACCEPTED) {
        throw createApiError("Only accepted requests can be marked completed.");
      }

      request.status = REQUEST_STATUS.COMPLETED;
      request.updatedAt = new Date().toISOString();
      recalcProfessionalMetrics(db, request.professionalId);
      updated = request;
    });

    const db = readDb();
    return enrichRequest(updated, db);
  }, 500);
}

export function addReview(payload) {
  return simulateRequest(() => {
    const { requestId, userId, rating, comment } = payload || {};
    if (!requestId || !userId || !rating) {
      throw createApiError("Request, user, and rating are required.");
    }

    let review = null;
    withDb((db) => {
      const request = db.requests.find((entry) => entry.id === requestId);
      if (!request || request.userId !== userId) {
        throw createApiError("Request not found.", 404);
      }
      if (request.status !== REQUEST_STATUS.COMPLETED) {
        throw createApiError("Review can be submitted only after completion.");
      }
      if (request.reviewId) {
        throw createApiError("Review already submitted for this request.");
      }

      review = {
        id: generateId("rev"),
        requestId,
        professionalId: request.professionalId,
        userId,
        rating: Number(rating),
        comment: String(comment || "").trim(),
        createdAt: new Date().toISOString(),
      };

      db.reviews.push(review);
      request.reviewId = review.id;
      request.updatedAt = new Date().toISOString();
      recalcProfessionalMetrics(db, request.professionalId);
    });

    return review;
  }, 580);
}

export function getAllRequests() {
  return simulateRequest(() => {
    const db = readDb();
    return db.requests
      .map((request) => enrichRequest(request, db))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, 500);
}
