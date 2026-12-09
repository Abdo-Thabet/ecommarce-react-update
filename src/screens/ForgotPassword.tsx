import { useState } from "react";
import { useNavigate } from "../lib/router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "../lib/api";
import {
  forgotPasswordSchema,
  resetCodeSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type ResetCodeValues,
  type ResetPasswordValues,
} from "../lib/validation";
import Icon from "../icons";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  const emailForm = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const codeForm = useForm<ResetCodeValues>({
    resolver: zodResolver(resetCodeSchema),
    defaultValues: { code: "" },
  });
  const passwordForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", rePassword: "" },
  });

  const sendCodeMutation = useMutation({
    mutationFn: (values: ForgotPasswordValues) =>
      api("/auth/forgotPasswords", { method: "POST", body: { email: values.email } }),
    onSuccess: (_data, values) => {
      setEmail(values.email);
      setMsg("We sent a code to your email. Check your inbox and enter it here.");
      setStep(2);
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (values: ResetCodeValues) =>
      api("/auth/verifyResetCode", { method: "POST", body: { resetCode: values.code } }),
    onSuccess: () => {
      setMsg("");
      setStep(3);
    },
  });

  const resetMutation = useMutation({
    mutationFn: (values: ResetPasswordValues) =>
      api("/auth/resetPassword", {
        method: "PUT",
        body: { email, newPassword: values.password },
      }),
    onSuccess: () => navigate("/login"),
  });

  const error = sendCodeMutation.error || verifyMutation.error || resetMutation.error;
  const loading = sendCodeMutation.isPending || verifyMutation.isPending || resetMutation.isPending;

  const Step = ({ n, active }: { n: number; active: boolean }) => (
    <div className="flex items-center">
      <div className={"w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 " + (active ? "bg-primary-600 text-white ring-4 ring-primary-100" : "bg-gray-100 text-gray-400")}>
        {active ? <Icon name="fas:check" /> : n}
      </div>
      {n < 3 && <div className="w-16 h-0.5 mx-2 transition-all duration-300 bg-gray-200"></div>}
    </div>
  );

  return (
    <div className="container py-16 mx-auto px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
        <div className="hidden lg:block">
          <div className="text-center space-y-6">
            <div className="relative inline-block">
              <div className="w-20 h-20 rounded-2xl bg-primary-100 flex items-center justify-center"><Icon name="fas:key" className="text-3xl text-primary-600" /></div>
              <div className="absolute -left-16 top-4 w-14 h-14 rounded-xl bg-white shadow-lg flex items-center justify-center -rotate-12"><Icon name="fas:lock" className="text-primary-600" /></div>
              <div className="absolute -right-16 top-8 w-14 h-14 rounded-xl bg-white shadow-lg flex items-center justify-center rotate-12"><Icon name="far:envelope" className="text-primary-600" /></div>
            </div>
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-800">Reset Your Password</h2>
              <p className="text-lg text-gray-600">Don't worry, it happens to the best of us. We'll help you get back into your account in no time.</p>
              <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
                <div className="flex items-center gap-2"><Icon name="far:envelope" className="text-primary-600" />Email Verification</div>
                <div className="flex items-center gap-2"><Icon name="fas:shield-halved" className="text-primary-600" />Secure Reset</div>
                <div className="flex items-center gap-2"><Icon name="fas:lock" className="text-primary-600" />Encrypted</div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4"><span className="text-3xl font-bold text-primary-600">Fresh<span className="text-gray-800">Cart</span></span></div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Forgot Password?</h1>
              <p className="text-gray-600">{step === 1 ? "No worries, we'll send you a reset code" : step === 2 ? "Enter the code we sent to your email" : "Choose a new password"}</p>
            </div>
            <div className="flex items-center justify-center mb-8">
              <Step n={1} active={step >= 1} />
              <Step n={2} active={step >= 2} />
              <Step n={3} active={step >= 3} />
            </div>
            {msg && <div className="bg-primary-50 border border-primary-200 text-primary-700 text-sm rounded-xl px-4 py-3 mb-4">{msg}</div>}
            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">{errorMessage(error)}</div>}
            {step === 1 && (
              <form className="space-y-6" onSubmit={emailForm.handleSubmit((values) => sendCodeMutation.mutate(values))} noValidate>
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                  <div className="relative">
                    <input type="email" id="email" className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all" placeholder="Enter your email address" aria-invalid={emailForm.formState.errors.email ? "true" : "false"} {...emailForm.register("email")} />
                    {emailForm.formState.errors.email && <p className="mt-1 text-sm text-red-600">{emailForm.formState.errors.email.message}</p>}
                    <Icon name="far:envelope" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 px-4 rounded-xl hover:bg-primary-700 transition-all font-semibold text-lg shadow-lg disabled:opacity-50">{loading ? "Sending..." : "Send Reset Code"}</button>
                <div className="text-center">
                  <a className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors" href="/login"><Icon name="fas:arrow-left" />Back to Sign In</a>
                </div>
              </form>
            )}
            {step === 2 && (
              <form className="space-y-6" onSubmit={codeForm.handleSubmit((values) => verifyMutation.mutate(values))} noValidate>
                <div>
                  <label htmlFor="code" className="block text-sm font-semibold text-gray-700 mb-2">Reset Code</label>
                  <div className="relative">
                    <input type="text" id="code" className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all tracking-widest" placeholder="Enter the code" aria-invalid={codeForm.formState.errors.code ? "true" : "false"} {...codeForm.register("code")} />
                    {codeForm.formState.errors.code && <p className="mt-1 text-sm text-red-600">{codeForm.formState.errors.code.message}</p>}
                    <Icon name="fas:key" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 px-4 rounded-xl hover:bg-primary-700 transition-all font-semibold text-lg shadow-lg disabled:opacity-50">{loading ? "Verifying..." : "Verify Code"}</button>
                <div className="text-center">
                  <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"><Icon name="fas:arrow-left" />Change email</button>
                </div>
              </form>
            )}
            {step === 3 && (
              <form className="space-y-6" onSubmit={passwordForm.handleSubmit((values) => resetMutation.mutate(values))} noValidate>
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                  <div className="relative">
                    <input type="password" id="newPassword" className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all" placeholder="Enter new password" aria-invalid={passwordForm.formState.errors.password ? "true" : "false"} {...passwordForm.register("password")} />
                    {passwordForm.formState.errors.password && <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.password.message}</p>}
                    <Icon name="fas:lock" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                  <div className="relative">
                    <input type="password" id="confirmPassword" className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all" placeholder="Confirm new password" aria-invalid={passwordForm.formState.errors.rePassword ? "true" : "false"} {...passwordForm.register("rePassword")} />
                    {passwordForm.formState.errors.rePassword && <p className="mt-1 text-sm text-red-600">{passwordForm.formState.errors.rePassword.message}</p>}
                    <Icon name="fas:lock" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 px-4 rounded-xl hover:bg-primary-700 transition-all font-semibold text-lg shadow-lg disabled:opacity-50">{loading ? "Resetting..." : "Reset Password"}</button>
              </form>
            )}
            <div className="text-center mt-8 pt-6 border-t border-gray-100">
              <p className="text-gray-600">Remember your password? <a className="text-primary-600 hover:text-primary-700 font-semibold transition-colors" href="/login">Sign In</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
