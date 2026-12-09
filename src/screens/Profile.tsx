import { useEffect, useState } from "react";
import { usePathname } from "../lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addAddressAction, changePasswordAction, removeAddressAction, updateProfileAction } from "../../app/actions";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "../lib/api";
import {
  accountSchema,
  addressSchema,
  changePasswordSchema,
  type AccountValues,
  type AddressValues,
  type ChangePasswordValues,
} from "../lib/validation";
import { queryKeys } from "../lib/queryKeys";
import { userIdFromToken } from "../lib/auth";
import { useApp } from "../store/AppContext";
import type { Address, SingleResponse, User } from "../types";
import PageHero from "../components/PageHero";
import Icon from "../icons";

export default function Profile() {
  const { user, setUser, token, ready, toast } = useApp();
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const tab = pathname?.endsWith("/settings") ? "settings" : "addresses";
  const [showAddressForm, setShowAddressForm] = useState(false);

  const {
    register: registerAccount,
    handleSubmit: handleAccountSubmit,
    setValue: setAccountValue,
    getFieldState: getAccountFieldState,
    formState: { errors: accountErrors },
  } = useForm<AccountValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: { name: user?.name || "", email: user?.email || "", phone: user?.phone || "" },
  });

  const {
    register: registerAddress,
    handleSubmit: handleAddressSubmit,
    reset: resetAddress,
    formState: { errors: addressErrors },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { name: "", details: "", phone: "", city: "" },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", rePassword: "" },
  });

  const userId = token ? userIdFromToken(token) : "";

  const profileQuery = useQuery({
    queryKey: queryKeys.userProfile(userId),
    enabled: Boolean(token && userId),
    queryFn: async () => {
      const response = await api<SingleResponse<User>>("/users/" + userId, { token });
      return { name: response.data.name, email: response.data.email, phone: response.data.phone ?? "" };
    },
  });

  const addressesQuery = useQuery({
    queryKey: queryKeys.addresses,
    enabled: Boolean(token),
    queryFn: async () => (await api<{ data: Address[] }>("/addresses", { token })).data ?? [],
  });
  const addresses = addressesQuery.data ?? [];

  useEffect(() => {
    const fill = (field: "name" | "email" | "phone", value?: string) => {
      if (value && !getAccountFieldState(field).isDirty) {
        setAccountValue(field, value, { shouldValidate: true });
      }
    };
    fill("name", profileQuery.data?.name || user?.name);
    fill("email", profileQuery.data?.email || user?.email);
    fill("phone", profileQuery.data?.phone);
  }, [profileQuery.data, user, getAccountFieldState, setAccountValue]);

  const updateAccountMutation = useMutation({
    mutationFn: async (values: AccountValues) => {
      const body: { name: string; phone: string; email?: string } = {
        name: values.name,
        phone: values.phone,
      };
      if (values.email !== (profileQuery.data?.email ?? user?.email ?? "")) body.email = values.email;
      const result = await updateProfileAction(body);
      if (!result.ok) throw new Error(result.message || "Could not update your details");
      return result;
    },
    onSuccess: (_data, values) => {
      if (user) setUser({ ...user, ...values });
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile(userId) });
      toast("Your details have been updated");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const addAddressMutation = useMutation({
    mutationFn: async (values: AddressValues) => {
      const result = await addAddressAction(values);
      if (!result.ok) throw new Error(result.message || "Could not add the address");
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.addresses });
      resetAddress({ name: "", details: "", phone: "", city: "" });
      setShowAddressForm(false);
      toast("Address added");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await removeAddressAction(id);
      if (!result.ok) throw new Error(result.message || "Could not delete the address");
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.addresses });
      toast("Address deleted");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  const changePasswordMutation = useMutation({
    mutationFn: (values: ChangePasswordValues) => changePasswordAction(values),
    onSuccess: (result) => {
      if (!result.ok) {
        toast(result.message || "Could not change your password", "error");
        return;
      }
      resetPasswordForm({ currentPassword: "", password: "", rePassword: "" });
      toast("Password changed");
    },
    onError: (error) => toast(errorMessage(error), "error"),
  });

  if (ready && !token) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-3">Sign in to view your profile</h1>
      <a href="/login?callbackUrl=/profile" className="inline-flex items-center gap-2 bg-primary-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-primary-700">Sign In</a>
    </div>
  );

  const save = (values: AccountValues) => updateAccountMutation.mutate(values);
  const addAddress = (values: AddressValues) => addAddressMutation.mutate(values);
  const delAddress = (id: string) => deleteAddressMutation.mutate(id);
  const changePassword = (values: ChangePasswordValues) => changePasswordMutation.mutate(values);

  const navItem = "flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors";
  const navIdle = "text-gray-700 hover:bg-gray-50";
  const navActive = "bg-primary-50 text-primary-700";
  const chipIdle = "w-9 h-9 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center";
  const chipActive = "w-9 h-9 rounded-lg bg-primary-600 text-white flex items-center justify-center";

  return (
    <div className="min-h-screen bg-gray-50/50">
      <PageHero crumbs={[{ label: "My Account" }]} icon="fas:user" title="My Account" subtitle="Manage your addresses and account settings" />

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-wrap gap-8 items-start">
          <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4" style={{ flex: "0 0 280px", maxWidth: "100%" }}>
            <h2 className="font-bold text-gray-900 px-2 pb-3">My Account</h2>
            <nav className="space-y-1">
              <a href="/profile" className={navItem + " " + (tab === "addresses" ? navActive : navIdle)}>
                <span className="flex items-center gap-3">
                  <span className={tab === "addresses" ? chipActive : chipIdle}><Icon name="fas:location-dot" /></span>
                  My Addresses
                </span>
                <Icon name="fas:chevron-right" className="text-gray-300 text-xs" />
              </a>
              <a href="/profile/settings" className={navItem + " " + (tab === "settings" ? navActive : navIdle)}>
                <span className="flex items-center gap-3">
                  <span className={tab === "settings" ? chipActive : chipIdle}><Icon name="fas:gear" /></span>
                  Settings
                </span>
                <Icon name="fas:chevron-right" className="text-gray-300 text-xs" />
              </a>
            </nav>
          </aside>

          {tab === "settings" ? (
            <div className="flex-1 min-w-0">
              <div className="mb-5">
                <h1 className="text-2xl font-bold text-gray-900">Account Settings</h1>
                <p className="text-gray-500 text-sm mt-1">Update your profile information and change your password</p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center shrink-0"><Icon name="fas:user" /></div>
                  <div>
                    <h2 className="font-bold text-gray-900">Profile Information</h2>
                    <p className="text-sm text-gray-500">Update your personal details</p>
                  </div>
                </div>
                <form onSubmit={handleAccountSubmit(save)} className="mt-6 space-y-4" noValidate>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                    <input placeholder="Your full name" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={accountErrors.name ? "true" : "false"} {...registerAccount("name")} />
                    {accountErrors.name && <p className="mt-1 text-sm text-red-600">{accountErrors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                    <input type="email" placeholder="Enter your email" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={accountErrors.email ? "true" : "false"} {...registerAccount("email")} />
                    {accountErrors.email && <p className="mt-1 text-sm text-red-600">{accountErrors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                    <input placeholder="01xxxxxxxxx" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={accountErrors.phone ? "true" : "false"} {...registerAccount("phone")} />
                    {accountErrors.phone && <p className="mt-1 text-sm text-red-600">{accountErrors.phone.message}</p>}
                  </div>
                  <button type="submit" disabled={updateAccountMutation.isPending} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-60">
                    <Icon name="fas:check" /> {updateAccountMutation.isPending ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 mt-6">
                <h2 className="font-bold text-gray-900">Account Information</h2>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3">
                    <span className="text-gray-500">User ID</span>
                    <span className="font-medium text-gray-800 break-all">{userId}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-500">Role</span>
                    <span className="font-medium text-gray-800 capitalize">{user?.role || "user"}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8 mt-6">
                <h2 className="font-bold text-gray-900">Change Password</h2>
                <p className="text-sm text-gray-500 mt-1">Update your account password</p>
                <form onSubmit={handlePasswordSubmit(changePassword)} className="mt-6 space-y-4" noValidate>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
                    <input type="password" placeholder="Enter current password" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={passwordErrors.currentPassword ? "true" : "false"} {...registerPassword("currentPassword")} />
                    {passwordErrors.currentPassword && <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                    <input type="password" placeholder="Enter new password" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={passwordErrors.password ? "true" : "false"} {...registerPassword("password")} />
                    <p className="text-xs text-gray-500 mt-1">Must be at least 8 characters</p>
                    {passwordErrors.password && <p className="mt-1 text-sm text-red-600">{passwordErrors.password.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                    <input type="password" placeholder="Confirm new password" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={passwordErrors.rePassword ? "true" : "false"} {...registerPassword("rePassword")} />
                    {passwordErrors.rePassword && <p className="mt-1 text-sm text-red-600">{passwordErrors.rePassword.message}</p>}
                  </div>
                  <button type="submit" disabled={changePasswordMutation.isPending} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold hover:bg-gray-800 disabled:opacity-60">
                    <Icon name="fas:key" /> {changePasswordMutation.isPending ? "Updating..." : "Change Password"}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">My Addresses</h1>
                  <p className="text-gray-500 text-sm mt-1">Manage your saved delivery addresses</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressForm(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700"
                >
                  <Icon name="fas:plus" /> Add Address
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                {addresses.length === 0 && !showAddressForm && (
                  <div className="py-10 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto text-xl"><Icon name="fas:location-dot" /></div>
                    <p className="font-bold text-gray-900 mt-4">No Addresses Yet</p>
                    <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">Add your first delivery address to make checkout faster and easier.</p>
                    <button type="button" onClick={() => setShowAddressForm(true)} className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700">
                      <Icon name="fas:plus" /> Add Your First Address
                    </button>
                  </div>
                )}

                {addresses.length > 0 && (
                  <div className="space-y-3">
                    {addresses.map((a) => (
                      <div key={a._id} className="flex items-start justify-between gap-3 border border-gray-100 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0"><Icon name="fas:location-dot" /></div>
                          <div className="text-sm">
                            <div className="font-semibold text-gray-800">{a.name || "Address"}</div>
                            <div className="text-gray-500">{a.details}, {a.city}</div>
                            <div className="text-gray-400 text-xs mt-0.5">{a.phone}</div>
                          </div>
                        </div>
                        <button onClick={() => delAddress(a._id)} className="text-red-500 hover:text-red-600 p-2" title="Delete"><Icon name="fas:xmark" /></button>
                      </div>
                    ))}
                  </div>
                )}

                {showAddressForm && (
                  <form onSubmit={handleAddressSubmit(addAddress)} className={addresses.length > 0 ? "mt-6 border-t border-gray-100 pt-6 space-y-4" : "space-y-4"} noValidate>
                    <h3 className="font-semibold text-gray-900">New Address</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Label</label>
                        <input placeholder="Home, Work..." className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" {...registerAddress("name")} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">City</label>
                        <input placeholder="Cairo, Alexandria..." className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={addressErrors.city ? "true" : "false"} {...registerAddress("city")} />
                        {addressErrors.city && <p className="mt-1 text-sm text-red-600">{addressErrors.city.message}</p>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Address Details</label>
                      <input placeholder="Street, building, apartment" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={addressErrors.details ? "true" : "false"} {...registerAddress("details")} />
                      {addressErrors.details && <p className="mt-1 text-sm text-red-600">{addressErrors.details.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                      <input placeholder="01xxxxxxxxx" className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:border-primary-500" aria-invalid={addressErrors.phone ? "true" : "false"} {...registerAddress("phone")} />
                      {addressErrors.phone && <p className="mt-1 text-sm text-red-600">{addressErrors.phone.message}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="submit" disabled={addAddressMutation.isPending} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 disabled:opacity-60">
                        <Icon name="fas:check" /> {addAddressMutation.isPending ? "Saving..." : "Save Address"}
                      </button>
                      <button type="button" onClick={() => setShowAddressForm(false)} className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50">Cancel</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
