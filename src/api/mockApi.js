export function createApiError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function simulateRequest(handler, baseDelay = 450) {
  return new Promise((resolve, reject) => {
    const delay = baseDelay + Math.floor(Math.random() * 350);
    const timer = typeof window !== "undefined" ? window.setTimeout : setTimeout;
    timer(() => {
      try {
        resolve(handler());
      } catch (error) {
        reject(error);
      }
    }, delay);
  });
}
