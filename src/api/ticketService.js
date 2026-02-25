import { createApiError, simulateRequest } from "./mockApi";
import { generateId, readDb, withDb } from "./mockDb";
import { ROLES, TICKET_STATUS } from "../utils/constants";

function enrichTicket(ticket, db) {
  const raisedBy = db.users.find((entry) => entry.id === ticket.userId);
  const assignedTo = db.users.find((entry) => entry.id === ticket.assignedTo);

  return {
    ...ticket,
    raisedByName: raisedBy?.name || "Unknown User",
    raisedByRole: raisedBy?.role || "-",
    assignedToName: assignedTo?.name || "Unassigned",
  };
}

export function createTicket(payload) {
  return simulateRequest(() => {
    const { userId, subject, description, priority } = payload || {};
    if (!userId || !subject || !description || !priority) {
      throw createApiError("All ticket fields are required.");
    }

    let created = null;
    withDb((db) => {
      const user = db.users.find((entry) => entry.id === userId);
      if (!user) {
        throw createApiError("Ticket owner not found.", 404);
      }

      const supportUser = db.users.find((entry) => entry.role === ROLES.SUPPORT);
      const now = new Date().toISOString();
      created = {
        id: generateId("tic"),
        userId,
        subject: subject.trim(),
        description: description.trim(),
        priority,
        status: TICKET_STATUS.OPEN,
        assignedTo: supportUser?.id || null,
        createdAt: now,
        updatedAt: now,
      };
      db.tickets.push(created);
    });

    const db = readDb();
    return enrichTicket(created, db);
  }, 560);
}

export function getTickets({ role, userId } = {}) {
  return simulateRequest(() => {
    const db = readDb();
    const scopedTickets = db.tickets.filter((ticket) => {
      if (role === ROLES.ADMIN || role === ROLES.SUPPORT) {
        return true;
      }
      if (!userId) {
        return false;
      }
      return ticket.userId === userId;
    });

    return scopedTickets
      .map((ticket) => enrichTicket(ticket, db))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, 520);
}

export function updateTicketStatus(ticketId, status, actorId) {
  return simulateRequest(() => {
    if (!Object.values(TICKET_STATUS).includes(status)) {
      throw createApiError("Invalid ticket status.");
    }

    let updated = null;
    withDb((db) => {
      const ticket = db.tickets.find((entry) => entry.id === ticketId);
      if (!ticket) {
        throw createApiError("Ticket not found.", 404);
      }
      ticket.status = status;
      ticket.updatedAt = new Date().toISOString();
      if (actorId) {
        ticket.assignedTo = actorId;
      }
      updated = ticket;
    });

    const db = readDb();
    return enrichTicket(updated, db);
  }, 500);
}
