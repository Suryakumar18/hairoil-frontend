"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!formData.name.trim() || formData.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) return 'Enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(formData.mobile)) return 'Enter a valid 10-digit mobile number.';
    if (formData.password.length < 6) return 'Password must be at least 6 characters.';
    if (formData.password !== formData.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      mobile: formData.mobile,
      password: formData.password,
    });
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.message || 'Registration failed.');
    }
  };

  const InputField = ({
    label, name, type = 'text', placeholder, autoComplete,
  }: {
    label: string; name: string; type?: string; placeholder: string; autoComplete?: string;
  }) => (
    <div>
      <label className="block text-xs tracking-[0.15em] uppercase mb-2 auth-label">{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name as keyof typeof formData]}
        onChange={handleChange}
        placeholder={placeholder}
        className="auth-input w-full"
        autoComplete={autoComplete}
      />
    </div>
  );

  return (
    <div className="auth-page min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #d4af37 0%, transparent 70%)' }} />
        <div className="absolute bottom-1/3 left-1/4 w-64 h-64 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #b48745 0%, transparent 70%)' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="auth-card w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="text-3xl font-serif font-extrabold tracking-wide inline-block"
              style={{
                background: 'linear-gradient(135deg, #f6eaac 0%, #d4af37 44%, #9e7415 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              ShiroVeda
            </motion.div>
          </Link>
          <div className="mt-1 text-xs tracking-[0.25em] uppercase opacity-50 auth-subtitle">
            Luxury Ayurvedic Haircare
          </div>
          <div className="mt-1 w-16 h-px mx-auto" style={{ background: 'linear-gradient(90deg, transparent, #d4af37, transparent)' }} />
        </div>

        <h1 className="text-2xl font-display font-semibold text-center mb-2 auth-title">
          Begin Your Ritual
        </h1>
        <p className="text-center text-sm opacity-60 mb-8 auth-subtitle">Create your ShiroVeda account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputField label="Full Name" name="name" placeholder="Your name" autoComplete="name" />
          <InputField label="Email Address" name="email" type="email" placeholder="namaste@example.com" autoComplete="email" />
          <InputField label="Mobile Number" name="mobile" type="tel" placeholder="10-digit mobile number" autoComplete="tel" />

          {/* Password */}
          <div>
            <label className="block text-xs tracking-[0.15em] uppercase mb-2 auth-label">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                className="auth-input w-full pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-80 transition-opacity"
                style={{ color: '#d4af37' }}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs tracking-[0.15em] uppercase mb-2 auth-label">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat your password"
              className="auth-input w-full"
              autoComplete="new-password"
            />
          </div>

          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-center py-2 px-3 rounded"
              style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              {error}
            </motion.p>
          )}

          {/* Terms */}
          <p className="text-xs opacity-40 text-center leading-relaxed">
            By registering, you agree to ShiroVeda&apos;s Terms of Service and Privacy Policy.
          </p>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            className="auth-btn w-full py-3 font-display font-semibold tracking-[0.1em] text-sm uppercase"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Creating Account...
              </span>
            ) : 'Create Account'}
          </motion.button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px" style={{ background: 'rgba(212,175,55,0.15)' }} />
          <span className="text-xs opacity-40">or</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(212,175,55,0.15)' }} />
        </div>

        <p className="text-center text-sm opacity-70">
          Already have an account?{' '}
          <Link href="/login" className="auth-link font-medium">Sign in</Link>
        </p>

        <p className="text-center mt-4">
          <Link href="/" className="text-xs opacity-40 hover:opacity-70 transition-opacity">
            ← Back to store
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
