import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import impiantiRoutes from "./routes/impianti.js";

dotenv.config();
const app = express();

// ==============================
// MIDDLEWARE GLOBALI
// ==============================
app.use(cors()); // ✅ Abilita richieste dal frontend (5173)
app.use(express.json()); // ✅ Parsing JSON
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.url}`);
  next();
});

// ==============================
// CONNESSIONE MONGODB
// ==============================
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb://admin:admin123@localhost:27017/eoscer?authSource=admin";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Connessione a MongoDB riuscita"))
  .catch((err) =>
    console.error("❌ Errore connessione MongoDB:", err.message)
  );

// ==============================
// ROTTE API
// ==============================
app.use("/api", authRoutes);
app.use("/api/impianti", impiantiRoutes);

// ==============================
// ROTTA DI TEST
// ==============================
app.get("/", (req, res) => {
  res.json({ message: "Benvenuto nell'API EOSCER" });
});

// ==============================
// AVVIO SERVER
// ==============================
const PORT = process.env.PORT || 8000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server EOSCER API in ascolto sulla porta ${PORT}`);
});
