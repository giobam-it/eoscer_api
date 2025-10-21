import express from "express";
import bcrypt from "bcryptjs";
import Utente from "../models/Utente.js"; // ✅ import corretto del modello

const router = express.Router();

// Registrazione utente
router.post("/register", async (req, res) => {
  try {
    console.log("📥 Dati ricevuti dal frontend:", req.body);

    const { nome, cognome, email, password, ruolo } = req.body;

    if (!nome || !cognome || !email || !password) {
      return res.status(400).json({ error: "Tutti i campi sono obbligatori." });
    }

    const existingUser = await Utente.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Utente già registrato." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const nuovoUtente = new Utente({
      nome,
      cognome,
      email,
      password: hashedPassword,
      ruolo,
    });

    await nuovoUtente.save();
    console.log("✅ Utente registrato:", nuovoUtente.email);
    res.status(201).json({ message: "Registrazione completata", user: nuovoUtente });
  } catch (error) {
    console.error("❌ Errore nella registrazione:", error);
    res.status(500).json({ error: "Errore interno del server", details: error.message });
  }
});

// ==============================
// LOGIN UTENTE
// ==============================
import jwt from "jsonwebtoken";

router.post("/login", async (req, res) => {
  try {
    console.log("🔐 Tentativo di login:", req.body);
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email e password obbligatorie." });
    }

    const utente = await Utente.findOne({ email });
    if (!utente) {
      console.log("❌ Nessun utente trovato con questa email");
      return res.status(401).json({ error: "Credenziali non valide." });
    }

    const isMatch = await bcrypt.compare(password, utente.password);
    if (!isMatch) {
      console.log("❌ Password errata per l'utente:", utente.email);
      return res.status(401).json({ error: "Credenziali non valide." });
    }

    // Genera token JWT
    const token = jwt.sign(
      { id: utente._id, ruolo: utente.ruolo },
      process.env.JWT_SECRET || "eoscer_secret",
      { expiresIn: "7d" }
    );

    console.log("✅ Login riuscito:", utente.email);
    res.status(200).json({
      message: "Login effettuato con successo",
      token,
      user: {
        nome: utente.nome,
        cognome: utente.cognome,
        email: utente.email,
        ruolo: utente.ruolo,
      },
    });
  } catch (error) {
    console.error("❌ Errore nel login:", error);
    res.status(500).json({ error: "Errore interno del server" });
  }
});






export default router;

