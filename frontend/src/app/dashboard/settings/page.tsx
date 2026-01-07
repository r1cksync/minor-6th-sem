'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Settings, User, Lock, Bell, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(6, 'Password must be at least 6 characters'),
    new_password: z.string().min(6, 'Password must be at least 6 characters'),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords don't match",
    path: ['confirm_password'],
  });

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isUpdating, setIsUpdating] = useState(false);

  const profileForm = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name || '',
      email: user?.email || '',
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  const onUpdateProfile = async (data: ProfileFormData) => {
    setIsUpdating(true);
    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  const onUpdatePassword = async (data: PasswordFormData) => {
    setIsUpdating(true);
    try {
      // API call would go here
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Password updated successfully');
      passwordForm.reset();
    } catch (error) {
      toast.error('Failed to update password');
    } finally {
      setIsUpdating(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
          <Settings className="w-8 h-8 text-primary-600" />
          Settings
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-48 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Profile Information
              </h2>
              <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-6">
                <div>
                  <label htmlFor="full_name" className="label">
                    Full Name
                  </label>
                  <input
                    id="full_name"
                    type="text"
                    {...profileForm.register('full_name')}
                    className={`input ${
                      profileForm.formState.errors.full_name ? 'input-error' : ''
                    }`}
                  />
                  {profileForm.formState.errors.full_name && (
                    <p className="error-text">
                      {profileForm.formState.errors.full_name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="label">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...profileForm.register('email')}
                    className={`input ${
                      profileForm.formState.errors.email ? 'input-error' : ''
                    }`}
                    disabled
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Email cannot be changed
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="btn-primary flex items-center gap-2"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Change Password
              </h2>
              <form
                onSubmit={passwordForm.handleSubmit(onUpdatePassword)}
                className="space-y-6"
              >
                <div>
                  <label htmlFor="current_password" className="label">
                    Current Password
                  </label>
                  <input
                    id="current_password"
                    type="password"
                    {...passwordForm.register('current_password')}
                    className={`input ${
                      passwordForm.formState.errors.current_password
                        ? 'input-error'
                        : ''
                    }`}
                  />
                  {passwordForm.formState.errors.current_password && (
                    <p className="error-text">
                      {passwordForm.formState.errors.current_password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="new_password" className="label">
                    New Password
                  </label>
                  <input
                    id="new_password"
                    type="password"
                    {...passwordForm.register('new_password')}
                    className={`input ${
                      passwordForm.formState.errors.new_password ? 'input-error' : ''
                    }`}
                  />
                  {passwordForm.formState.errors.new_password && (
                    <p className="error-text">
                      {passwordForm.formState.errors.new_password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirm_password" className="label">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm_password"
                    type="password"
                    {...passwordForm.register('confirm_password')}
                    className={`input ${
                      passwordForm.formState.errors.confirm_password
                        ? 'input-error'
                        : ''
                    }`}
                  />
                  {passwordForm.formState.errors.confirm_password && (
                    <p className="error-text">
                      {passwordForm.formState.errors.confirm_password.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="btn-primary flex items-center gap-2"
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  {
                    id: 'email_generations',
                    label: 'Generation Complete',
                    description: 'Get notified when your generation is ready',
                  },
                  {
                    id: 'email_updates',
                    label: 'Product Updates',
                    description: 'Receive updates about new features',
                  },
                  {
                    id: 'email_tips',
                    label: 'Tips & Tutorials',
                    description: 'Get tips on how to use FolkFusion AI',
                  },
                ].map((notification) => (
                  <label
                    key={notification.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  >
                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-5 h-5 mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {notification.label}
                      </p>
                      <p className="text-sm text-gray-500">
                        {notification.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
              <button className="btn-primary mt-6">Save Preferences</button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
