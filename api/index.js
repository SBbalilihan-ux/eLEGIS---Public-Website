// Vercel serves everything under /api with this one function: an Express app
// is already a (req, res) handler, so it can be exported straight through.
export { default } from "../backend/src/server.js";
