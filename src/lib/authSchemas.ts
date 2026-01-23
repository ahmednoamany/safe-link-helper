import { z } from "zod";

export const gmailEmailSchema = z
  .string()
  .trim()
  .email("البريد الإلكتروني غير صحيح")
  .refine((v) => v.toLowerCase().endsWith("@gmail.com"), {
    message: "يُسمح فقط ببريد Gmail (@gmail.com)",
  });

// Strong password policy:
// - min 8 chars
// - at least 1 lowercase, 1 uppercase, 1 number, 1 special
export const strongPasswordSchema = z
  .string()
  .min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف")
  .max(72, "كلمة المرور طويلة جداً")
  .refine((v) => /[a-z]/.test(v), "يجب أن تحتوي على حرف صغير")
  .refine((v) => /[A-Z]/.test(v), "يجب أن تحتوي على حرف كبير")
  .refine((v) => /\d/.test(v), "يجب أن تحتوي على رقم")
  .refine((v) => /[^A-Za-z0-9]/.test(v), "يجب أن تحتوي على رمز خاص");

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "الاسم مطلوب").max(100, "الاسم طويل جداً"),
    email: gmailEmailSchema,
    password: strongPasswordSchema,
    confirmPassword: z.string(),
    phone: z
      .string()
      .trim()
      .min(7, "رقم الهاتف قصير جداً")
      .max(30, "رقم الهاتف طويل جداً"),
    age: z
      .string()
      .trim()
      .refine((v) => /^\d+$/.test(v), "العمر يجب أن يكون رقم")
      .transform((v) => Number(v))
      .refine((v) => v >= 1 && v <= 120, "العمر غير صالح"),
    bloodType: z.string().trim().min(1, "اختر فصيلة الدم"),
    chronicConditions: z.string().trim().max(500, "النص طويل جداً").optional().default(""),
    allergies: z.string().trim().max(500, "النص طويل جداً").optional().default(""),
    medications: z.string().trim().max(500, "النص طويل جداً").optional().default(""),
    emergencyNotes: z.string().trim().max(1000, "النص طويل جداً").optional().default(""),
    agreeToPolicy: z.boolean().refine((v) => v === true, "يجب الموافقة على سياسة الخصوصية"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمات المرور غير متطابقة",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

export type SignupValues = z.infer<typeof signupSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
