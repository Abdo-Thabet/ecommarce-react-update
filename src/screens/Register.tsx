import { useState } from "react";
import { useNavigate } from "../lib/router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "../lib/api";
import { registerSchema, type RegisterValues } from "../lib/validation";
import { useApp } from "../store/AppContext";
import type { AuthResponse } from "../types";
import Icon from "../icons";

export default function Register() {
  const { signIn, toast } = useApp();
  const navigate = useNavigate();
  const [terms, setTerms] = useState(false);
  const [termsError, setTermsError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", rePassword: "", phone: "" },
  });

  const signupMutation = useMutation({
    mutationFn: (values: RegisterValues) =>
      api<AuthResponse>("/auth/signup", { method: "POST", body: values }),
    onSuccess: async (_data, values) => {
      const result = await signIn(values.email, values.password);
      toast(result.ok ? "Account created successfully" : "Account created, please sign in");
      navigate(result.ok ? "/" : "/login");
    },
  });

  const onSubmit = (values: RegisterValues) => {
    if (!terms) {
      setTermsError("Please accept the Terms of Service and Privacy Policy");
      return;
    }
    setTermsError("");
    signupMutation.mutate(values);
  };

  const password = watch("password") || "";
  const strength = (() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    return score;
  })();
  const strengthLabel = ["Weak", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-lime-500", "bg-primary-600"][strength];

  return (
    <div className="container py-16 mx-auto px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
        <div className="hidden lg:block">
          <div className="text-center space-y-6">
            <img className="w-full h-80 object-cover rounded-2xl shadow-lg" src="https://storage.googleapis.com/uxpilot-auth.appspot.com/2e5810ff3e-e750761ebcd4ae5907db.png" alt="fresh vegetables" />
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-800">Welcome to FreshCart</h2>
              <p className="text-lg text-gray-600">Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.</p>
            </div>
            <ul className="space-y-4 text-left max-w-md mx-auto">
              <li className="flex items-center gap-4">
                <div className="icon size-12 text-lg bg-primary-200 text-primary-600 rounded-full flex justify-center items-center"><Icon name="fas:leaf" /></div>
                <div><h2 className="text-lg font-semibold">Premium Quality</h2><p className="text-gray-600">Premium quality products sourced from trusted suppliers.</p></div>
              </li>
              <li className="flex items-center gap-4">
                <div className="icon size-12 text-lg bg-primary-200 text-primary-600 rounded-full flex justify-center items-center"><Icon name="fas:truck-fast" /></div>
                <div><h2 className="text-lg font-semibold">Fast Delivery</h2><p className="text-gray-600">Same-day delivery available in most areas</p></div>
              </li>
              <li className="flex items-center gap-4">
                <div className="icon size-12 text-lg bg-primary-200 text-primary-600 rounded-full flex justify-center items-center"><Icon name="fas:shield-halved" /></div>
                <div><h2 className="text-lg font-semibold">Secure Shopping</h2><p className="text-gray-600">Your data and payments are completely secure</p></div>
              </li>
            </ul>
            <div className="review bg-white shadow-sm p-4 rounded-md text-left">
              <div className="author flex items-center gap-4 mb-4">
                <img alt="Sarah Johnson" width="512" height="512" className="size-12 rounded-full" src="/media/review-author.04728971.png" />
                <div>
                  <h3>Sarah Johnson</h3>
                  <div className="rating text-yellow-300 flex">{Array.from({ length: 5 }).map((_, i) => <Icon key={i} name="fas:star" />)}</div>
                </div>
              </div>
              <blockquote><p className="italic text-gray-600">"FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!"</p></blockquote>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-lg px-6 py-10">
          <h2 className="text-center text-3xl font-semibold mb-2">Create Your Account</h2>
          <p className="text-center text-gray-600">Start your fresh journey with us today</p>
          <div className="register-options flex gap-2 *:grow my-10">
            <button type="button" onClick={() => toast("Google sign-up is not available right now", "error")} className="btn bg-transparent border border-gray-300 hover:bg-gray-100 flex justify-center items-center gap-2 py-3 rounded-xl" aria-label="Sign up with Google"><Icon name="fab:google" className="text-red-500" /><span>Google</span></button>
            <button type="button" onClick={() => toast("Facebook sign-up is not available right now", "error")} className="btn bg-transparent border border-gray-300 hover:bg-gray-100 flex justify-center items-center gap-2 py-3 rounded-xl" aria-label="Sign up with Facebook"><Icon name="fab:facebook" className="text-blue-600" /><span>Facebook</span></button>
          </div>
          <div className="divider relative w-full h-0.5 bg-gray-300/30 my-4 flex items-center">
            <span className="absolute left-1/2 -translate-x-1/2 bg-white px-4 text-sm text-gray-500">or</span>
          </div>
          <form className="space-y-7" onSubmit={handleSubmit(onSubmit)} noValidate>
            {signupMutation.error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{errorMessage(signupMutation.error)}</div>}
            <div className="flex flex-col gap-2">
              <label htmlFor="name">Name*</label>
              <input type="text" id="name" className="form-control w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="Ali" aria-invalid={errors.name ? "true" : "false"} {...register("name")} />
              {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="email">Email*</label>
              <input type="email" id="email" className="form-control w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="ali@example.com" autoComplete="email" aria-invalid={errors.email ? "true" : "false"} {...register("email")} />
              {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="password">Password*</label>
              <input type="password" id="password" className="form-control w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="create a strong password" autoComplete="new-password" aria-invalid={errors.password ? "true" : "false"} {...register("password")} />
              <div className="password-requirements">
                <div className="flex items-center gap-2">
                  <div className="bar grow h-1 bg-gray-200 rounded-md overflow-hidden">
                    <div className={"progress h-full transition-all duration-300 ease-out " + strengthColor} style={{ width: (strength * 25) + "%" }}></div>
                  </div>
                  <span className="text-sm font-medium min-w-[50px]">{strengthLabel}</span>
                </div>
              </div>
              {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
              <p className="text-gray-500 -mt-2 text-xs">Must be at least 8 characters with numbers and symbols</p>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="rePassword">Confirm Password*</label>
              <input type="password" id="rePassword" className="form-control w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="confirm your password" autoComplete="new-password" aria-invalid={errors.rePassword ? "true" : "false"} {...register("rePassword")} />
              {errors.rePassword && <p className="text-sm text-red-600">{errors.rePassword.message}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="phone">Phone Number*</label>
              <input type="tel" id="phone" className="form-control w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" placeholder="01012345678" aria-invalid={errors.phone ? "true" : "false"} {...register("phone")} />
              {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
            </div>
            <div className="flex items-start gap-3">
              <input
                id="terms"
                type="checkbox"
                checked={terms}
                onChange={(event) => {
                  setTerms(event.target.checked);
                  setTermsError("");
                }}
                className="mt-1 w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="terms" className="text-sm text-gray-600">
                I agree to the <a className="text-primary-600 hover:text-primary-700" href="/terms">Terms of Service</a> and <a className="text-primary-600 hover:text-primary-700" href="/privacy">Privacy Policy</a> <span className="text-red-500">*</span>
              </label>
            </div>
            {termsError && <p className="text-sm text-red-600">{termsError}</p>}
            <button type="submit" disabled={signupMutation.isPending} className="w-full bg-primary-600 text-white py-3 px-4 rounded-xl hover:bg-primary-700 transition-all duration-200 font-semibold text-lg shadow-lg disabled:opacity-50">{signupMutation.isPending ? "Creating account..." : "Create My Account"}</button>
          </form>
          <p className="text-center text-gray-600 mt-6">Already have an account? <a className="text-primary-600 hover:text-primary-700 font-semibold" href="/login">Sign In</a></p>
        </div>
      </div>
    </div>
  );
}
