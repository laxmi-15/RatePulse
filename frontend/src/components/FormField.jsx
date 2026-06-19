import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function FormField({
  label,
  type = 'text',
  name,
  value,
  onChange,
  icon: Icon,
  required = false,
  error = '',
  showStrength = false,
  placeholder = '',
  rows = 3,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const isTextarea = type === 'textarea';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  // Simple password strength calculator
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: '', color: 'text-red-500 dark:text-red-400', barColor: 'bg-red-500' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 0:
      case 1:
        return { score, text: 'Weak', color: 'text-red-500 dark:text-red-400', barColor: 'bg-red-500' };
      case 2:
        return { score, text: 'Fair', color: 'text-orange-500 dark:text-orange-400', barColor: 'bg-orange-500' };
      case 3:
        return { score, text: 'Good', color: 'text-yellow-600 dark:text-yellow-400', barColor: 'bg-yellow-500' };
      case 4:
      default:
        return { score, text: 'Strong', color: 'text-emerald-500 dark:text-emerald-400', barColor: 'bg-emerald-500' };
    }
  };

  const strength = isPassword && showStrength ? getPasswordStrength(value) : null;

  return (
    <div className="space-y-1.5 w-full text-left">
      {label && (
        <label
          htmlFor={name}
          className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 select-none"
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <div className="relative rounded-xl">
        {Icon && (
          <div
            className={`absolute left-0 pointer-events-none text-slate-400 dark:text-slate-500 flex ${
              isTextarea ? 'top-3.5 pl-3.5 items-start' : 'inset-y-0 items-center pl-3.5'
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
          </div>
        )}

        {isTextarea ? (
          <textarea
            name={name}
            id={name}
            value={value}
            onChange={onChange}
            required={required}
            rows={rows}
            placeholder={placeholder || `Enter store address...`}
            className={`block w-full rounded-xl border bg-slate-50/50 dark:bg-slate-900/50 py-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none ${
              Icon ? 'pl-11' : 'pl-4'
            } pr-4 ${
              error
                ? 'border-red-500 dark:border-red-500/50 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                : 'border-slate-200 dark:border-slate-800/80 focus:border-indigo-500'
            }`}
            {...props}
          />
        ) : (
          <input
            type={inputType}
            name={name}
            id={name}
            value={value}
            onChange={onChange}
            required={required}
            placeholder={placeholder || `Enter ${label?.toLowerCase() || ''}`}
            className={`block w-full rounded-xl border bg-slate-50/50 dark:bg-slate-900/50 py-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none ${
              Icon ? 'pl-11' : 'pl-4'
            } ${isPassword ? 'pr-11' : 'pr-4'} ${
              error
                ? 'border-red-500 dark:border-red-500/50 focus:ring-2 focus:ring-red-500 focus:border-red-500'
                : 'border-slate-200 dark:border-slate-800/80 focus:border-indigo-500'
            }`}
            {...props}
          />
        )}

        {isPassword && value && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg m-1"
          >
            {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
          </button>
        )}
      </div>

      {/* Password Strength Meter */}
      {strength && value && (
        <div className="space-y-1 pt-1">
          <div className="flex justify-between items-center text-[10px]">
            <span className="text-slate-500 dark:text-slate-400 font-semibold uppercase">Password strength</span>
            <span className={`font-bold uppercase ${strength.color}`}>
              {strength.text}
            </span>
          </div>
          <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className={`h-full flex-1 rounded-full transition-all duration-300 ${
                  i < strength.score ? strength.barColor : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Validation Message */}
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 font-semibold pl-1 animate-pulse-subtle">
          {error}
        </p>
      )}
    </div>
  );
}
