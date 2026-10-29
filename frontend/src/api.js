// Uses the live backend URL when deployed, and localhost when developing.
// The .replace() removes a trailing slash so URLs don't end up with "//".
export const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

// Keep API calls in one place so pages handle responses the same way.
export async function apiRequest(path, { method = "GET", body, token } = {}) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    // Use status 0 for network errors, since there's no server response.
    return {
      ok: false,
      status: 0,
      data: { message: "Could not reach the server. Please try again later." },
    };
  }
}