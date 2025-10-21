import bcrypt from "bcryptjs";

const plain = "gabri123";
const hash = "$2b$10$N8IYad8z4J/nzjzU5gAxVuJH2C7GJBr8Hyo0f8TwSPc2IX0oT1HTu";

const result = await bcrypt.compare(plain, hash);
console.log("Confronto bcrypt:", result);
