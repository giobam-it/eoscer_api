import bcrypt from "bcryptjs";

const password = "gabri123";
const hash = await bcrypt.hash(password, 10);
console.log("Nuovo hash bcrypt:", hash);
