export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function request(path: string, data?: unknown, method = data === undefined ? "GET" : "POST") {
  const form = data instanceof FormData;
  const response = await fetch(path, {
    method,
    cache: "no-store",
    headers: {
      "X-BnB-Request": "1",
      ...(form ? {} : { "Content-Type": "application/json" }),
    },
    body: form ? data : JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (response.status === 401) throw new ApiError("Please log in to continue.", 401);
  if (response.status === 429) throw new ApiError("Too many attempts. Please wait and try again.", response.status);
  if (!response.ok) {
    const messages = Object.values(result).flat().filter(value => typeof value === "string");
    throw new ApiError(messages.join(" ") || "Please check the information and try again.", response.status);
  }
  return result;
}

const apiService = {
  get: (path: string) => request(path),
  patch: (path: string, data: unknown) => request(path, data, "PATCH"),
  post: (path: string, data: unknown) => request(path, data),
};

export default apiService;
