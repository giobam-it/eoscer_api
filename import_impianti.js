import mongoose from "mongoose";
import XLSX from "xlsx";
import dotenv from "dotenv";
import Impianto from "./models/Impianto.js";

dotenv.config();

const filePath = "./impianti_database.xlsx";
const sheetName = "database_eos_unito_pulito"; // nome del foglio nel file

// Connessione a MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connesso a MongoDB"))
  .catch((err) => console.error("❌ Errore connessione MongoDB:", err));

(async () => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    console.log(`📘 File caricato: ${filePath}`);
    console.log(`📄 Foglio: ${sheetName} (${rows.length} righe)`);

    let inseriti = 0;
    let aggiornati = 0;
    const riepilogo = [];

    for (const r of rows) {
      if (!r["POD"]) continue;

      // 🧩 Normalizza il campo "TIPO"
      let tipoPulito = String(r["TIPO"] || "").trim();
      if (tipoPulito.toLowerCase().includes("prosumer")) tipoPulito = "Prosumer";
      else if (tipoPulito.toLowerCase().includes("consumer")) tipoPulito = "Consumer";
      else tipoPulito = "Altro";

      const codice = String(r["POD"]).trim();

      const imp = {
        codicePOD: codice,
        comune: r["COMUNE"] || "",
        indirizzo: r["INDIRIZZO"] || "",
        potenza_kWp: Number(r["kWp"]) || 0,
        produzione_kWh_annua: Number(r["kWh"]) || 0,
        tipo: tipoPulito,
        stato: "Attivo",
        coordinate: {
          latitudine: null,
          longitudine: null,
        },
      };

      // 🔄 Se esiste → aggiorna, altrimenti crea
      const esistente = await Impianto.findOne({ codicePOD: codice });

      if (esistente) {
        await Impianto.updateOne({ codicePOD: codice }, imp);
        console.log(`🔁 Impianto aggiornato: ${codice}`);
        aggiornati++;
        riepilogo.push({
          codicePOD: codice,
          comune: imp.comune,
          tipo: r["TIPO"] || "",
          azione: "aggiornato",
        });
      } else {
        await Impianto.create(imp);
        console.log(`🆕 Impianto inserito: ${codice}`);
        inseriti++;
        riepilogo.push({
          codicePOD: codice,
          comune: imp.comune,
          tipo: r["TIPO"] || "",
          azione: "inserito",
        });
      }
    }

    // 🕒 Timestamp di esecuzione
    const now = new Date();
    const timestamp = now.toLocaleString("it-IT", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    console.log(`\n🕒 Import eseguito il ${timestamp}\n`);

    // 📊 Report finale
    console.log("📊 Riepilogo operazioni:");
    console.table(riepilogo.slice(-25)); // mostra ultimi 25 aggiornati/inseriti

    console.log(`✅ Importazione completata! Inseriti: ${inseriti}, Aggiornati: ${aggiornati}`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Errore durante l'importazione:", err);
    process.exit(1);
  }
})();
