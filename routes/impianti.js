import express from "express";
import Impianto from "../models/Impianto.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ LOG per capire se il file è caricato
console.log("📦 Rotte impianti caricate");

// ✅ TEST: verifica connessione
router.get("/ping", (req, res) => {
  res.json({ message: "pong impianti" });
});

// ✅ GET: elenco impianti
router.get("/", authMiddleware, async (req, res) => {
  try {
    let impianti;
    if (req.user.role === "admin") {
      impianti = await Impianto.find().populate("utente", "nome cognome email");
      console.log(`👁️ Admin ${req.user.email} ha caricato ${impianti.length} impianti`);
    } else {
      impianti = await Impianto.find({ utente: req.user.id });
      console.log(`👤 Utente ${req.user.email} ha ${impianti.length} impianti`);
    }
    res.json(impianti);
  } catch (err) {
    console.error("❌ Errore caricamento impianti:", err);
    res.status(500).json({ message: "Errore server" });
  }
});

// ✅ POST: creazione nuovo impianto
router.post("/create", authMiddleware, async (req, res) => {
  console.log("📩 Richiesta POST /create ricevuta");
  try {
    const data = req.body;
    if (!data.codicePOD) {
      return res.status(400).json({ message: "Codice POD obbligatorio" });
    }

    const userId = req.user.role === "admin" && data.utente ? data.utente : req.user.id;

    const nuovoImpianto = new Impianto({
      ...data,
      utente: userId,
    });

    await nuovoImpianto.save();
    console.log(`✅ Impianto creato da ${req.user.email}: ${data.codicePOD}`);
    res.status(201).json(nuovoImpianto);
  } catch (err) {
    console.error("❌ Errore creazione impianto:", err);
    res.status(500).json({ message: "Errore creazione impianto" });
  }
});

// ✅ PUT: aggiornamento impianto
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const impianto = await Impianto.findById(req.params.id);

    if (!impianto) {
      return res.status(404).json({ message: "Impianto non trovato" });
    }

    // Controllo: solo l'admin o il proprietario possono modificare
    if (req.user.role !== "admin" && impianto.utente.toString() !== req.user.id) {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    Object.assign(impianto, req.body);
    await impianto.save();

    console.log(`✏️ Impianto ${impianto._id} aggiornato da ${req.user.email}`);
    res.json(impianto);
  } catch (err) {
    console.error("❌ Errore aggiornamento impianto:", err);
    res.status(500).json({ message: "Errore aggiornamento impianto" });
  }
});

// ✅ DELETE: eliminazione impianto
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const impianto = await Impianto.findById(req.params.id);

    if (!impianto) {
      return res.status(404).json({ message: "Impianto non trovato" });
    }

    // Controllo: solo l'admin o il proprietario possono eliminare
    if (req.user.role !== "admin" && impianto.utente.toString() !== req.user.id) {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    await impianto.deleteOne();
    console.log(`🗑️ Impianto ${impianto._id} eliminato da ${req.user.email}`);
    res.json({ message: "Impianto eliminato con successo" });
  } catch (err) {
    console.error("❌ Errore eliminazione impianto:", err);
    res.status(500).json({ message: "Errore eliminazione impianto" });
  }
});


export default router;
