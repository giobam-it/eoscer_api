import XLSX from "xlsx";

const filePath = "./impianti_database.xlsx";
const sheetName = "database_eos_unito_pulito";

const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(sheet);

if (data.length === 0) {
  console.log("❌ Nessun dato trovato nel foglio indicato!");
  process.exit(1);
}

console.log("📄 Intestazioni trovate nel primo record:");
console.log(Object.keys(data[0]));
