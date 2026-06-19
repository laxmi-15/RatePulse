import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import FormField from '../components/FormField';
import { Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!oldPassword) {
      errs.oldPassword = 'Current password is required.';
    }

    if (!newPassword) {
      errs.newPassword = 'New password is required.';
    } else {
      if (newPassword.length < 8 || newPassword.length > 16) {
        errs.newPassword = 'New password must be between 8 and 16 characters.';
      } else if (!/[A-Z]/.test(newPassword)) {
        errs.newPassword = 'New password must contain at least 1 uppercase letter.';
      } else if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';/]/.test(newPassword)) {
        errs.newPassword = 'New password must contain at least 1 special character.';
      }
    }

    if (newPassword !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setServerError('');
    setSuccess(false);

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setLoading(true);

    try {
      await changePassword(oldPassword, newPassword);
      setSuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setServerError(err || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-md mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          Change Password
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Update your credentials to maintain account security
        </p>
      </div>

      {serverError && (
        <div className="flex items-center space-x-2 rounded-xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-600 dark:text-red-400 animate-pulse-subtle">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center space-x-2 rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-sm text-green-600 dark:text-green-400">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span>Password changed successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 space-y-5">
        <FormField
          label="Current Password"
          name="oldPassword"
          type="password"
          required
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
          error={errors.oldPassword}
          icon={Lock}
        />

        <FormField
          label="New Password"
          name="newPassword"
          type="password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          error={errors.newPassword}
          icon={Lock}
          showStrength={true}
        />

        <FormField
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={errors.confirmPassword}
          icon={Lock}
        />

        <button
          type="submit"
          disabled={loading}
          className="flex w-full justify-center rounded-xl bg-indigo-600 py-3 px-4 text-sm font-semibold text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 cursor-pointer"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <span>Update Password</span>
          )}
        </button>
      </form>
    </motion.div>
  );
}
