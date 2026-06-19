import React, { useState } from 'react';
import api from '../services/api';
import FormField from '../components/FormField';
import { UserPlus, AlertCircle, CheckCircle, User, Mail, Lock, MapPin, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminAddUser() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'USER'
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name) {
      errs.name = 'Name is required.';
    } else if (formData.name.length < 20 || formData.name.length > 60) {
      errs.name = 'Name must be between 20 and 60 characters.';
    }

    if (!formData.email) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!formData.address) {
      errs.address = 'Address is required.';
    } else if (formData.address.length > 400) {
      errs.address = 'Address cannot exceed 400 characters.';
    }

    const pass = formData.password;
    if (!pass) {
      errs.password = 'Password is required.';
    } else {
      if (pass.length < 8 || pass.length > 16) {
        errs.password = 'Password must be between 8 and 16 characters.';
      } else if (!/[A-Z]/.test(pass)) {
        errs.password = 'Password must contain at least 1 uppercase letter.';
      } else if (!/[!@#$%^&*(),.?":{}|<>_+\-=\[\]\\';/]/.test(pass)) {
        errs.password = 'Password must contain at least 1 special character.';
      }
    }

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess(false);

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setLoading(true);

    try {
      await api.post('/admin/users', formData);
      setSuccess(true);
      setFormData({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'USER'
      });
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setServerError(err.response?.data?.message || 'Failed to create user.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          Add New User
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Register new System Administrators, Normal Users, or Store Owners directly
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
          <span>User account created successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm dark:shadow-2xl/10 space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Full Name */}
          <div className="sm:col-span-2">
            <FormField
              label="Full Name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              icon={User}
            />
          </div>

          {/* Email Address */}
          <div>
            <FormField
              label="Email Address"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              icon={Mail}
            />
          </div>

          {/* User Role Selection */}
          <div className="text-left space-y-1.5">
            <div className="relative">
              <div className="absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none text-slate-400 dark:text-slate-500">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <select
                name="role"
                id="role"
                required
                value={formData.role}
                onChange={handleChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 pl-11 pr-4 py-3 text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all duration-200 text-sm appearance-none cursor-pointer"
              >
                <option value="USER" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">Normal User</option>
                <option value="STORE_OWNER" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">Store Owner</option>
                <option value="ADMIN" className="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300">System Administrator</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-505 font-semibold pl-1 uppercase tracking-wider">
              System Role
            </p>
          </div>

          {/* Temporary Password */}
          <div className="sm:col-span-2">
            <FormField
              label="Temporary Password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              icon={Lock}
              showStrength={true}
            />
          </div>

          <div className="sm:col-span-2">
            <FormField
              label="Postal Address"
              name="address"
              type="textarea"
              required
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
              icon={MapPin}
              placeholder="Enter full postal address..."
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 cursor-pointer"
          >
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <UserPlus className="h-4.5 w-4.5 shrink-0" />
                <span>Create User</span>
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
