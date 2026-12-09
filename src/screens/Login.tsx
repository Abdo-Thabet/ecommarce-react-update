import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "../lib/router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { errorMessage } from "../lib/api";
import { loginSchema, type LoginValues } from "../lib/validation";
import { useApp } from "../store/AppContext";
import Icon from "../icons";

export default function Login() {
  const { signIn, toast, token } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const back = params.get("callbackUrl") || "/";
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (values: LoginValues) => {
      const result = await signIn(values.email, values.password);
      if (!result.ok) throw new Error(result.error || "Could not sign you in");
      return result;
    },
    onSuccess: () => {
      toast("Signed in successfully");
      navigate(back.startsWith("/") ? back : "/");
    },
  });

  useEffect(() => {
    if (token) navigate("/");
  }, [token, navigate]);

  const onSubmit = (values: LoginValues) => {
    loginMutation.mutate(values);
  };

  return (
    <div className="container py-16 mx-auto px-4" id="login-section">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
        <div className="hidden lg:block">
          <div className="text-center space-y-6">
            <img className="w-full h-96 object-cover rounded-2xl shadow-lg" src="https://storage.googleapis.com/uxpilot-auth.appspot.com/2e5810ff3e-e750761ebcd4ae5907db.png" alt="fresh vegetables and fruits shopping cart illustration" />
            <div className="space-y-4">
              <h2 className="text-3xl font-bold text-gray-800">FreshCart - Your One-Stop Shop for Fresh Products</h2>
              <p className="text-lg text-gray-600">Join thousands of happy customers who trust FreshCart for their daily grocery needs</p>
              <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
                <div className="flex items-center gap-2"><Icon name="fas:truck" className="text-primary-600" />Free Delivery</div>
                <div className="flex items-center gap-2"><Icon name="fas:shield-halved" className="text-primary-600" />Secure Payment</div>
                <div className="flex items-center gap-2"><Icon name="fas:headset" className="text-primary-600" />24/7 Support</div>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-12">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <span className="text-3xl font-bold text-primary-600">Fresh<span className="text-gray-800">Cart</span></span>
              </div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back!</h1>
              <p className="text-gray-600">Sign in to continue your fresh shopping experience</p>
            </div>
            <div className="space-y-3 mb-6">
              <button type="button" onClick={() => toast("Google sign-in is not available right now, please use your email", "error")} className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all duration-200">
                <Icon name="fab:google" className="text-red-500" />
                <span className="font-medium text-gray-700">Continue with Google</span>
              </button>
              <button type="button" onClick={() => toast("Facebook sign-in is not available right now, please use your email", "error")} className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-gray-200 rounded-xl hover:border-primary-300 hover:bg-primary-50 transition-all duration-200">
                <Icon name="fab:facebook" className="text-blue-600" />
                <span className="font-medium text-gray-700">Continue with Facebook</span>
              </button>
            </div>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-gray-500 font-medium">OR CONTINUE WITH EMAIL</span></div>
            </div>
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
              {loginMutation.error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{errorMessage(loginMutation.error)}</div>}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                <div className="relative">
                  <input type="email" className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all" placeholder="Enter your email" id="email" aria-invalid={errors.email ? "true" : "false"} {...register("email")} />
                  <Icon name="far:envelope" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700">Password</label>
                  <a className="text-sm text-primary-600 hover:text-primary-700 cursor-pointer font-medium" href="/forget-password">Forgot Password?</a>
                </div>
                <div className="relative">
                  <input type={show ? "text" : "password"} id="password" className="w-full px-4 py-3 pl-12 pr-12 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100 transition-all" placeholder="Enter your password" aria-invalid={errors.password ? "true" : "false"} {...register("password")} />
                  <Icon name="fas:lock" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <Icon name="fas:eye" />
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 text-primary-600 accent-primary-600 border-2 border-gray-300 rounded focus:ring-primary-500" name="rememberMe" />
                  <span className="ml-3 text-sm text-gray-700">Keep me signed in</span>
                </label>
              </div>
              <button type="submit" disabled={loginMutation.isPending} className="w-full bg-primary-600 text-white py-3 px-4 rounded-xl hover:bg-primary-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">{loginMutation.isPending ? "Signing in..." : "Sign In"}</button>
            </form>
            <div className="text-center mt-8 pt-6 border-t border-gray-100">
              <p className="text-gray-600">New to FreshCart? <a className="text-primary-600 hover:text-primary-700 font-semibold transition-colors" href="/register">Create an account</a></p>
              <div className="flex items-center justify-center gap-6 mt-4 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Icon name="fas:lock" />SSL Secured</span>
                <span className="flex items-center gap-1"><Icon name="fas:users" />50K+ Users</span>
                <span className="flex items-center gap-1"><Icon name="fas:star" />4.9 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
