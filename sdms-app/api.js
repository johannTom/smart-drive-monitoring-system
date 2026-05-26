// api.js
import { API_BASE_URL } from "./config";

async function handleResponse(res) {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

// Authentication
export async function register(userData) {
  const res = await fetch(`${API_BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });
  return handleResponse(res);
}

export async function login(email, password) {
  const res = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
}

// Profile
export async function fetchProfile() {
  const res = await fetch(`${API_BASE_URL}/profile`);
  return handleResponse(res);
}

// Trips
export async function fetchTrips() {
  const res = await fetch(`${API_BASE_URL}/trips`);
  return handleResponse(res);
}

export async function createTrip(tripPayload) {
  const res = await fetch(`${API_BASE_URL}/trips`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(tripPayload),
  });
  return handleResponse(res);
}

// Children Management (for parents)
export async function fetchChildren(parentId) {
  const res = await fetch(`${API_BASE_URL}/children/${parentId}`);
  return handleResponse(res);
}

export async function addChild(childData) {
  const res = await fetch(`${API_BASE_URL}/children`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(childData),
  });
  return handleResponse(res);
}

export async function updateChild(childId, childData) {
  const res = await fetch(`${API_BASE_URL}/children/${childId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(childData),
  });
  return handleResponse(res);
}

export async function deleteChild(childId) {
  const res = await fetch(`${API_BASE_URL}/children/${childId}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

// Dashboard - Get child's driving data
export async function fetchChildDashboard(childId) {
  const res = await fetch(`${API_BASE_URL}/dashboard/api/${childId}/trips`);
  return handleResponse(res);
}
