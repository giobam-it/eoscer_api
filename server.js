// ===============================================
// 🌱 EOS CER - Backend API
// server.js (versione stabile e pulita)
// ===============================================

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

// ===============================================
// 📦 IMPORT DELLE ROTTE (ESM VERSIONE CORRETTA)
// ===============================================
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import impiantiRoutes from "./routes/impianti.js";
import statsRoutes from "./routes/stats.js";
import testRoutes from "./routes/test.js";  // 👈 aggiunta corretta

const app = express();

// ===============================================
// 🔒 VALIDAZIONE CONFIG OBBLIGATORIA
// ===============================================
const requiredEnv = ["MONGO_URI", "JWT_SECRET"];
const missing = requiredEnv.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`❌ Variabili ambiente mancanti: ${missing.join(", ")}`);
  process.exit(1);
}

// ===============================================
// 🔧 MIDDLEWARE — devono stare PRIMA delle rotte
// ===============================================
const corsOrigin = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "*";
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================================
// 🔧 LOG CONFIG (SENZA SEGRETI)
// ===============================================
console.log("==================================================");
console.log("🔧 CARICAMENTO CONFIG");
console.log("NODE_ENV:", process.env.NODE_ENV || "development");
console.log("CORS_ORIGIN:", corsOrigin);
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "SET" : "MISSING");
console.log("==================================================");

// ===============================================
// 🔌 CONNESSIONE MONGO
// ===============================================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connesso a MongoDB"))
  .catch((err) => {
    console.error("❌ Errore MongoDB:", err.message);
    process.exit(1);
  });

// ===============================================
// 🚦 ROTTE API
// ===============================================
app.use("/api", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/impianti", impiantiRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/test", testRoutes);  // 👈 rotta test funzionante

// ===============================================
// 🚀 AVVIO SERVER
// ===============================================
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Server API EOS CER avviato sulla porta ${PORT}`);
});

