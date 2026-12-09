import { useNavigate } from "../lib/router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { errorMessage } from "../lib/api";
import { changePasswordSchema, type ChangePasswordValues } from "../lib/validation";
import { useApp } from "../store/AppContext";
import { changePasswordAction } from "../../app/actions";
import Icon from "../icons";

export default function ChangePassword() {
  const { token, ready, toast, signIn, user } = useApp();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", rePassword: "" },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (values: ChangePasswordValues) => changePasswordAction(values),
    onSuccess: async (result, values) => {
      if (!result.ok) {
        toast(result.message || "Could not change your password", "error");
        return;
      }
      if (user?.email) await signIn(user.email, values.password);
      toast("Password changed");
      navigate("/profile");
    },
  });

  if (ready && !token) return <div className="container mx-auto px-4 py-20 text-center"><a className="text-primary-600 font-medium" href="/login?callbackUrl=/profile/change-password">Sign in first</a></div>;

  const onSubmit = (values: ChangePasswordValues) => {
    changePasswordMutation.mutate(values);
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-lg">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-4"><Icon name="fas:key" className="text-xl" /></div>
          <h1 className="text-2xl font-bold text-gray-900">Change Password</h1>
          <p className="text-gray-500 text-sm mt-1">Keep your account secure</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {changePasswordMutation.error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">{errorMessage(changePasswordMutation.error)}</div>}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Current password</label>
            <input type="password" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500" aria-invalid={errors.currentPassword ? "true" : "false"} {...register("currentPassword")} />
            {errors.currentPassword && <p className="mt-1 text-sm text-red-600">{errors.currentPassword.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">New password</label>
            <input type="password" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500" aria-invalid={errors.password ? "true" : "false"} {...register("password")} />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm new password</label>
            <input type="password" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500" aria-invalid={errors.rePassword ? "true" : "false"} {...register("rePassword")} />
            {errors.rePassword && <p className="mt-1 text-sm text-red-600">{errors.rePassword.message}</p>}
          </div>
          <button type="submit" disabled={changePasswordMutation.isPending} className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 disabled:opacity-60">{changePasswordMutation.isPending ? "Updating..." : "Update Password"}</button>
          <a href="/profile" className="block text-center text-sm text-gray-500 hover:text-primary-600">Back to profile</a>
        </form>
      </div>
    </div>
  );
}
