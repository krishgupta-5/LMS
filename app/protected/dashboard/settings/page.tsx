"use client";

import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import { useEffect, useState } from "react";
import { signOut, updatePassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function SettingsPage() {
  const user = useAuthGuard();
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    achievements: true,
    weekly: true,
  });
  const [preferences, setPreferences] = useState({
    theme: "dark",
    language: "english",
    autoplay: "true",
    quality: "auto",
  });

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      window.location.href = "/auth/login";
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  const handlePreferenceChange = (key: string, value: string) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
  };

  const handlePasswordChange = (key: string, value: string) => {
    setPasswordData((prev) => ({ ...prev, [key]: value }));
    setPasswordError("");
    setPasswordSuccess("");
  };

  const handlePasswordUpdate = async () => {
    if (!user) return;

    if (passwordData.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }

    setLoading(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      await updatePassword(user, passwordData.newPassword);
      setPasswordSuccess("Password updated successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: any) {
      console.error("Error updating password:", error);
      if (error.code === "auth/weak-password") {
        setPasswordError("Password is too weak");
      } else {
        setPasswordError("Failed to update password");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen font-sans text-gray-100 bg-[#02040a]">
      {/* Animated blue background like main website */}
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-blue-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      <div className="flex">
        <aside className="hidden md:flex flex-col w-64 bg-[#02040a]/80 backdrop-blur-md border-r border-blue-500/10 fixed h-full z-30">
          <div className="p-6 pt-8 pb-6">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">Settings</h1>
            </div>
          </div>
        </aside>

        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 relative z-10 max-w-[1600px]">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
              <p className="text-gray-400">
                Manage your account settings and preferences
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 mb-8 bg-[#02040a]/30 p-1 rounded-lg">
              {[
                { id: "profile", label: "Profile", icon: "👤" },
                { id: "notifications", label: "Notifications", icon: "🔔" },
                { id: "preferences", label: "Preferences", icon: "🎨" },
                { id: "account", label: "Account", icon: "⚙️" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    activeTab === tab.id
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
              {activeTab === "profile" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Profile Information
                  </h2>
                  <div className="text-gray-400">
                    Profile settings coming soon...
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Notification Preferences
                  </h2>
                  <div className="text-gray-400">
                    Notification settings coming soon...
                  </div>
                </div>
              )}

              {activeTab === "preferences" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Learning Preferences
                  </h2>
                  <div className="text-gray-400">
                    Preference settings coming soon...
                  </div>
                </div>
              )}

              {activeTab === "account" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Account Management
                  </h2>

                  <div className="space-y-4">
                    <div className="p-4 bg-[#02040a]/30 rounded-lg">
                      <h3 className="font-medium text-white mb-2">
                        Email Address
                      </h3>
                      <p className="text-gray-400 mb-3">{user.email}</p>
                      <button className="text-sm text-blue-400 hover:text-blue-300">
                        Change Email
                      </button>
                    </div>

                    <div className="p-4 bg-[#02040a]/30 rounded-lg">
                      <h3 className="font-medium text-white mb-2">Password</h3>

                      {passwordError && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg mb-3">
                          <p className="text-red-400 text-sm">
                            {passwordError}
                          </p>
                        </div>
                      )}

                      {passwordSuccess && (
                        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg mb-3">
                          <p className="text-green-400 text-sm">
                            {passwordSuccess}
                          </p>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Current Password
                          </label>
                          <input
                            type="password"
                            value={passwordData.currentPassword}
                            onChange={(e) =>
                              handlePasswordChange(
                                "currentPassword",
                                e.target.value,
                              )
                            }
                            className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Enter current password"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            New Password
                          </label>
                          <input
                            type="password"
                            value={passwordData.newPassword}
                            onChange={(e) =>
                              handlePasswordChange(
                                "newPassword",
                                e.target.value,
                              )
                            }
                            className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Enter new password"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            value={passwordData.confirmPassword}
                            onChange={(e) =>
                              handlePasswordChange(
                                "confirmPassword",
                                e.target.value,
                              )
                            }
                            className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                            placeholder="Confirm new password"
                          />
                        </div>

                        <button
                          onClick={handlePasswordUpdate}
                          disabled={
                            loading ||
                            !passwordData.newPassword ||
                            !passwordData.confirmPassword
                          }
                          className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loading ? "Updating..." : "Update Password"}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <h3 className="font-medium text-red-400 mb-2">
                        Danger Zone
                      </h3>
                      <p className="text-gray-400 mb-3">Irreversible actions</p>
                      <div className="flex gap-3">
                        <button className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors">
                          Delete Account
                        </button>
                        <button
                          onClick={handleSignOut}
                          disabled={loading}
                          className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors disabled:opacity-50"
                        >
                          {loading ? "Signing out..." : "Sign Out"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
