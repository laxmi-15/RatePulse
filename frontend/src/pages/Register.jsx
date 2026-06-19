import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormField from '../components/FormField';
import { Star, Mail, Lock, User, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    address: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    // Name validation
    if (!formData.name) {
      errs.name = 'Name is required.';
    } else if (formData.name.length < 20 || formData.name.length > 60) {
      errs.name = 'Name must be between 20 and 60 characters.';
    }

    // Email validation
    if (!formData.email) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }

    // Address validation
    if (!formData.address) {
      errs.address = 'Address is required.';
    } else if (formData.address.length > 400) {
      errs.address = 'Address cannot exceed 400 characters.';
    }

    // Password validation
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
      await register(formData.name, formData.email, formData.password, formData.address);
      setSuccess(true);
      setFormData({ name: '', email: '', password: '', address: '' });
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      } else {
        setServerError(err.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-12 sm:px-6 lg:px-8 transition-colors duration-200 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 right-0 h-[450px] w-[450px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-lg space-y-8 rounded-3xl bg-white/70 dark:bg-slate-900/60 p-8 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-xl shadow-2xl"
      >
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm">
            <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
          </div>
          <h2 className="mt-5 text-center text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Create an account
          </h2>
          <p className="mt-1.5 text-center text-sm text-slate-500 dark:text-slate-400">
            Register on <span className="font-semibold text-indigo-600 dark:text-indigo-400">RatePulse</span> to rate stores and post feedback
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
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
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

            <FormField
              label="Address"
              name="address"
              type="textarea"
              required
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
              icon={MapPin}
              placeholder="Enter your full residential address..."
            />

            <FormField
              label="Password"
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

          <div>
            <button
              type="submit"
              disabled={loading || success}
              className="group relative flex w-full justify-center rounded-xl bg-indigo-600 py-3 px-4 text-sm font-semibold text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200 disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 cursor-pointer"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <span>Register</span>
              )}
            </button>
          </div>
        </form>

        <div className="text-center text-sm border-t border-slate-100 dark:border-slate-800 pt-5">
          <span className="text-slate-500 dark:text-slate-400">Already have an account? </span>
          <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors">
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
