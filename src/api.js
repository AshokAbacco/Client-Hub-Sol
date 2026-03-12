// src/api.js  –  Client Hub Solutions
import axios from "axios";

const API = axios.create({
  baseURL:"https://international-business-solutions.onrender.com/api",
});

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser    = (data) => API.post("/auth/login", data);

// GET /auth/users  (admin – used in MembersData & Projectmembership)
export const getUsers = (token) =>
  API.get("/auth/users", { headers: { Authorization: `Bearer ${token}` } });

// ─── SAMPLES ─────────────────────────────────────────────────────────────────
// Public list  (used in Samples page)
export const getAllSamples = () => API.get("/samples/get-all");

// User's own samples  (used in MyProjects & UploadSamples)
export const getMySamples = (token) =>
  API.get("/samples", { headers: { Authorization: `Bearer ${token}` } });

// Admin – all samples  (used in Dashboard & Projectmembership)
export const getAllSamplesAdmin = (token) =>
  API.get("/samples/admin/all", { headers: { Authorization: `Bearer ${token}` } });

// Samples uploaded by a specific user  (used in MembersData)
export const getSamplesByUser = (userId, token) =>
  API.get(`/samples/user/${userId}`, { headers: { Authorization: `Bearer ${token}` } });

// Sample row-data – authenticated  (used in MyProjects)
export const getSampleData = (sampleId, token) =>
  API.get(`/samples/${sampleId}/data`, { headers: { Authorization: `Bearer ${token}` } });

// Sample row-data – public  (used in MembersData, Projectmembership, UploadSamples)
export const getSampleDataPublic = (sampleId) =>
  API.get(`/samples/${sampleId}/data/public`);

// Upload a sample  (used in UploadSamples)
export const uploadSample = (formData, token) =>
  API.post("/samples/upload", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

// Upload a sample on behalf of a user  (used in MembersData – admin)
export const uploadSampleForUser = (formData, token) =>
  API.post("/samples/upload-for-user", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

// Delete a sample  (used in MyProjects & MembersData)
export const deleteSample = (sampleId, token) =>
  API.delete(`/samples/${sampleId}`, { headers: { Authorization: `Bearer ${token}` } });

// ─── DOWNLOADS ───────────────────────────────────────────────────────────────
// Request a download  (used in Samples)
export const requestDownload = (data) => API.post("/downloads/request", data);

// Download leads  (used in Dashboard – admin)
export const getDownloadLeads = (token) =>
  API.get("/downloads/leads", { headers: { Authorization: `Bearer ${token}` } });

// ─── REFERRAL ────────────────────────────────────────────────────────────────
// Get my referral stats  (used in Reference)
export const getReferralStats = (token) =>
  API.get("/referral/my-stats", { headers: { Authorization: `Bearer ${token}` } });

// Submit a referral  (used in Reference)
export const submitReferral = (data, token) =>
  API.post("/referral", data, { headers: { Authorization: `Bearer ${token}` } });

// ─── CONTACT ─────────────────────────────────────────────────────────────────
// Send contact form  (used in ContactUs)
export const sendContactMessage = (data) => API.post("/contact", data);

// ─── PROJECTS ────────────────────────────────────────────────────────────────
export const getProjects   = ()      => API.get("/projects");
export const createProject = (data)  => API.post("/projects", data);

export default API;