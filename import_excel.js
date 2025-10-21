import mongoose from "mongoose";
import XLSX from "xlsx";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/eoscer";

mongoose.connect(mongoURI)
  .then(() => console.log("✅ Connessione MongoDB OK"))
  .catch(err => console.error("❌ Errore connessione MongoDB:", err));

const workbook = XLSX.readFile("./Database.xlsx");
const sheetName = workbook.SheetNames[0];
const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" });

async function importData() {
  try {
    console.log(`📦 Importazione di ${data.length} record...`);
    for (const record of data) {

      // Salta le righe non utili (intestazioni)
      if (!record.__EMPTY_3 || record.__EMPTY_3 === "NOME") continue;

      const tipo = record.__EMPTY_1 || "utente";
      const cognome = record.__EMPTY_2;
      const nome = record.__EMPTY_3;
      const email = record.__EMPTY_5 || `${nome}.${cognome}@example.com`;
      const codiceFiscale = record.__EMPTY_4 || "";
      const telefono = record.__EMPTY_6 || "";
      const ruolo = tipo.toLowerCase().includes("prosumer") ? "tecnico" : "utente";

      const user = new User({
        nome,
        cognome,
        email,
        password: codiceFiscale || "password123",
        ruolo
      });

      await user.save();
      console.log(`✅ Inserito utente: ${nome} ${cognome} (${ruolo})`);
    }

    console.log("🎉 Importazione completata con successo!");
    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Errore durante importazione:", error);
    mongoose.connection.close();
  }
}

importData();
