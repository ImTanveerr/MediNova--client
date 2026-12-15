import { z } from "zod";

/** Same rules as the API: 8+ characters with an uppercase letter, a lowercase letter and a number. */
export const strongPasswordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters")
    .regex(/[a-z]/, "Password needs a lowercase letter")
    .regex(/[A-Z]/, "Password needs an uppercase letter")
    .regex(/\d/, "Password needs a number");

export const loginZodSchema = z.object({
    email : z.email("Invalid email address"),
    // Login only checks presence: strength rules apply when a password is set, not when it's used
    // (older accounts may still have a weaker password until they change it).
    password : z.string()
        .min(1, "Password is required")
})

export type ILoginPayload = z.infer<typeof loginZodSchema>;