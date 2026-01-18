'use client';

import { useAuthGuard } from '@/lib/useAuthGuard';
import AppShell from '@/components/ui/AppShell';
import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function SettingsPage() {
  const user = useAuthGuard();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    achievements: true,
    weekly: true,
  });
  const [preferences, setPreferences] = useState({
    theme: 'dark',
    language: 'english',
    autoplay: 'true',
    quality: 'auto',
  });

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      window.location.href = '/auth/login';
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }));
  };

  const handlePreferenceChange = (key: string, value: string) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  if (!user) return null;

  return (
    <div className="min-h-screen font-sans text-gray-100 bg-[#02040a]">
      {/* Animated blue background like main website */}
      <div className="fixed inset-0 -z-40 pointer-events-none overflow-hidden flex justify-center items-center">
        <div className="absolute top-[-10%] w-[70vw] h-[70vh] bg-blue-700/10 blur-[130px] rounded-full animate-pulse" />
        <div
          className="absolute top-[5%] w-[50vw] h-[50vh] bg-indigo-600/10 blur-[100px] rounded-full animate-pulse"
          style={{ animationDelay: '1.5s' }}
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
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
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
              <p className="text-gray-400">Manage your account settings and preferences</p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 mb-8 bg-[#02040a]/30 p-1 rounded-lg">
              {[
                { id: 'profile', label: 'Profile', icon: '👤' },
                { id: 'notifications', label: 'Notifications', icon: '🔔' },
                { id: 'preferences', label: 'Preferences', icon: '🎨' },
                { id: 'account', label: 'Account', icon: '⚙️' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-[#02040a]/50 backdrop-blur-sm border border-blue-500/10 rounded-2xl p-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">Profile Information</h2>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <span className="text-2xl text-white font-bold">
                        {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {user.displayName || 'User'}
                      </h3>
                      <p className="text-gray-400">{user.email}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Display Name
                      </label>
                      <input
                        type="text"
                        defaultValue={user.displayName || ''}
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                        placeholder="Enter your name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
                      <textarea
                        rows={3}
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none resize-none"
                        placeholder="Tell us about yourself..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Location
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                        placeholder="City, Country"
                      />
                    </div>
                  </div>

                  <button className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors">
                    Save Profile
                  </button>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">Notification Preferences</h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-[#02040a]/30 rounded-lg">
                      <div>
                        <h3 className="font-medium text-white">Email Notifications</h3>
                        <p className="text-sm text-gray-400">
                          Receive updates and announcements via email
                        </p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('email', !notifications.email)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notifications.email ? 'bg-blue-500' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            notifications.email ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#02040a]/30 rounded-lg">
                      <div>
                        <h3 className="font-medium text-white">Push Notifications</h3>
                        <p className="text-sm text-gray-400">
                          Get instant notifications in your browser
                        </p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('push', !notifications.push)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notifications.push ? 'bg-blue-500' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            notifications.push ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#02040a]/30 rounded-lg">
                      <div>
                        <h3 className="font-medium text-white">Achievement Alerts</h3>
                        <p className="text-sm text-gray-400">
                          Celebrate your milestones and achievements
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handleNotificationChange('achievements', !notifications.achievements)
                        }
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notifications.achievements ? 'bg-blue-500' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            notifications.achievements ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#02040a]/30 rounded-lg">
                      <div>
                        <h3 className="font-medium text-white">Weekly Progress</h3>
                        <p className="text-sm text-gray-400">
                          Get weekly summary of your learning progress
                        </p>
                      </div>
                      <button
                        onClick={() => handleNotificationChange('weekly', !notifications.weekly)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          notifications.weekly ? 'bg-blue-500' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            notifications.weekly ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'preferences' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">Learning Preferences</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Theme</label>
                      <select
                        value={preferences.theme}
                        onChange={e => handlePreferenceChange('theme', e.target.value)}
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                        <option value="auto">Auto</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Language
                      </label>
                      <select
                        value={preferences.language}
                        onChange={e => handlePreferenceChange('language', e.target.value)}
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="english">English</option>
                        <option value="hindi">Hindi</option>
                        <option value="spanish">Spanish</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Video Quality
                      </label>
                      <select
                        value={preferences.quality}
                        onChange={e => handlePreferenceChange('quality', e.target.value)}
                        className="w-full px-4 py-2 bg-[#02040a]/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                      >
                        <option value="auto">Auto</option>
                        <option value="1080p">1080p</option>
                        <option value="720p">720p</option>
                        <option value="480p">480p</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#02040a]/30 rounded-lg">
                      <div>
                        <h3 className="font-medium text-white">Autoplay Videos</h3>
                        <p className="text-sm text-gray-400">
                          Automatically play next video in series
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          handlePreferenceChange(
                            'autoplay',
                            preferences.autoplay === 'true' ? 'false' : 'true'
                          )
                        }
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          preferences.autoplay === 'true' ? 'bg-blue-500' : 'bg-gray-600'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            preferences.autoplay === 'true' ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'account' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">Account Management</h2>

                  <div className="space-y-4">
                    <div className="p-4 bg-[#02040a]/30 rounded-lg">
                      <h3 className="font-medium text-white mb-2">Email Address</h3>
                      <p className="text-gray-400 mb-3">{user.email}</p>
                      <button className="text-sm text-blue-400 hover:text-blue-300">
                        Change Email
                      </button>
                    </div>

                    <div className="p-4 bg-[#02040a]/30 rounded-lg">
                      <h3 className="font-medium text-white mb-2">Password</h3>
                      <p className="text-gray-400 mb-3">Last changed 30 days ago</p>
                      <button className="text-sm text-blue-400 hover:text-blue-300">
                        Change Password
                      </button>
                    </div>

                    <div className="p-4 bg-[#02040a]/30 rounded-lg">
                      <h3 className="font-medium text-white mb-2">Two-Factor Authentication</h3>
                      <p className="text-gray-400 mb-3">
                        Add an extra layer of security to your account
                      </p>
                      <button className="text-sm text-blue-400 hover:text-blue-300">
                        Enable 2FA
                      </button>
                    </div>

                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <h3 className="font-medium text-red-400 mb-2">Danger Zone</h3>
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
                          {loading ? 'Signing out...' : 'Sign Out'}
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
