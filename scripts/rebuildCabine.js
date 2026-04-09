import mongoose from "mongoose";
import dotenv from "dotenv";
import Impianto from "../models/Impianto.js";
import Cabina from "../models/Cabina.js";

dotenv.config();

async function rebuild() {
  try {
    console.log("🔌 Connessione a MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connesso!");

    // svuota cabine per ricrearle in modo pulito
    await Cabina.deleteMany({});
    console.log("🧹 Cabine eliminate. Ricostruzione...");

    // recupera tutti gli impianti
    const impianti = await Impianto.find();

    // raggruppa per cabina
    const cabineMap = {};

    for (const imp of impianti) {
      const cab = imp.cabina;
      if (!cab) continue;

      if (!cabineMap[cab]) {
        cabineMap[cab] = {
          codice: cab,
          totale_impianti: 0,
          totale_kWp: 0,
          totale_kWn: 0,
          impianti: []
        };
      }

      cabineMap[cab].totale_impianti++;
      cabineMap[cab].totale_kWp += imp.potenza_kWp || 0;
      cabineMap[cab].totale_kWn += imp.potenza_kWn || 0;
      cabineMap[cab].impianti.push(imp._id);
    }

    // salva tutte le cabine aggiornate
    for (const cab of Object.values(cabineMap)) {
      await Cabina.create(cab);
      console.log(`📡 Cabina aggiornata: ${cab.codice}`);
    }

    console.log("\n🎉 RICOSTRUZIONE COMPLETATA!");
    process.exit();
  } catch (err) {
    console.error("❌ Errore:", err);
    process.exit(1);
  }
}

rebuild();
