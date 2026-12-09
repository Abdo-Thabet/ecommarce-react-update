import { z } from "zod";

/* ---- Field rules ---- */

export const emailField = z.email("Enter a valid email address");

export const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/[0-9]/, "Password must include a number")
  .regex(/[^A-Za-z0-9]/, "Password must include a symbol");

export const phoneField = z
  .string()
  .regex(
    /^(?:\+?20|0)?1[0125]\d{8}$/,
    "Enter an Egyptian mobile number, for example 01012345678"
  );

const requiredText = (message: string, min = 1) =>
  z.string().trim().min(min, message);

/* ---- Auth ---- */

export const loginSchema = z.object({
  email: emailField,
  password: requiredText("Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: requiredText("Enter your full name", 2),
    email: emailField,
    password: passwordField,
    rePassword: requiredText("Confirm your password"),
    phone: phoneField,
  })
  .refine((values) => values.password === values.rePassword, {
    message: "Password and confirmation do not match",
    path: ["rePassword"],
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ email: emailField });
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, "Enter the code we emailed you")
    .regex(/^\d+$/, "The reset code is numbers only"),
});
export type ResetCodeValues = z.infer<typeof resetCodeSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    rePassword: requiredText("Confirm your new password"),
  })
  .refine((values) => values.password === values.rePassword, {
    message: "Password and confirmation do not match",
    path: ["rePassword"],
  });
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: requiredText("Enter your current password"),
    password: passwordField,
    rePassword: requiredText("Confirm your new password"),
  })
  .refine((values) => values.password === values.rePassword, {
    message: "The new password and its confirmation do not match",
    path: ["rePassword"],
  });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

/* ---- Account, address and checkout ---- */

export const accountSchema = z.object({
  name: requiredText("Enter your name", 2),
  email: emailField,
  phone: phoneField,
});
export type AccountValues = z.infer<typeof accountSchema>;

export const addressSchema = z.object({
  name: z.string().optional(),
  details: requiredText("Enter the street, building and apartment", 5),
  city: requiredText("Enter your city", 2),
  postalCode: z
    .string()
    .regex(/^\d*$/, "Postal code should be numbers only")
    .optional(),
  phone: phoneField,
});
export type AddressValues = z.infer<typeof addressSchema>;

export const checkoutSchema = z.object({
  city: requiredText("Enter your city", 2),
  details: requiredText("Enter the street, building and apartment", 5),
  phone: phoneField,
});
export type CheckoutValues = z.infer<typeof checkoutSchema>;

/* ---- Contact, reviews, newsletter, coupon, filters ---- */

export const contactSchema = z.object({
  name: requiredText("Enter your name", 2),
  email: emailField,
  subject: z.string().optional(),
  message: requiredText("Tell us how we can help", 10),
});
export type ContactValues = z.infer<typeof contactSchema>;

export const reviewSchema = z.object({
  rating: z
    .number({ error: "Choose a rating" })
    .min(1, "Choose a rating from 1 to 5 stars")
    .max(5, "Choose a rating from 1 to 5 stars"),
  review: requiredText("Write a few words about the product", 3),
});
export type ReviewValues = z.infer<typeof reviewSchema>;

export const newsletterSchema = z.object({ email: emailField });
export type NewsletterValues = z.infer<typeof newsletterSchema>;

export const couponSchema = z.object({
  coupon: requiredText("Enter a coupon code first"),
});
export type CouponValues = z.infer<typeof couponSchema>;

const optionalPrice = (message: string) =>
  z
    .string()
    .refine((value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0), {
      message,
    })
    .optional();

export const productFiltersSchema = z
  .object({
    search: z.string().optional(),
    minPrice: optionalPrice("Enter a valid minimum price"),
    maxPrice: optionalPrice("Enter a valid maximum price"),
  })
  .refine(
    (values) =>
      !values.minPrice ||
      !values.maxPrice ||
      Number(values.minPrice) <= Number(values.maxPrice),
    { message: "The maximum price must be higher than the minimum", path: ["maxPrice"] }
  );
export type ProductFilterValues = z.infer<typeof productFiltersSchema>;
