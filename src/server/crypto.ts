import { createHash, randomBytes } from "node:crypto";
import { hash, verify } from "@node-rs/argon2";

// argon2id is the library default
export const hashPassword = (password: string) => hash(password);
export const verifyPassword = (saved: string, password: string) => verify(saved, password);
export const newToken = () => randomBytes(32).toString("hex");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
