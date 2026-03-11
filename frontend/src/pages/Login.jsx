import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError('');
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    if (mode === 'signup' && !form.name) { setError('Name is required.'); return; }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await signup(form.name, form.email, form.password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 flex items-center justify-center px-5">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <div className="font-serif font-light text-4xl tracking-widest mb-2">T<span className="text-gold">I</span>E</div>
          <p className="font-mono text-mist text-xs tracking-widest uppercase">
            {mode === 'login' ? 'Welcome back, traveler' : 'Join the journey'}
          </p>
        </div>

        <div className="glass-card p-8">
          {/* Mode switcher */}
          <div className="flex rounded overflow-hidden border border-white/10 mb-6">
            {['login', 'signup'].map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                className="flex-1 py-2.5 font-mono text-xs tracking-widest uppercase transition-all duration-200 cursor-pointer border-0"
                style={{
                  background: mode === m ? 'var(--gold)' : 'transparent',
                  color: mode === m ? 'var(--ink)' : 'var(--mist)',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            {mode === 'signup' && (
              <div>
                <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Name</label>
                <input className="form-input" placeholder="Your name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>
            )}
            <div>
              <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Email</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="font-mono text-gold text-xs tracking-widest uppercase block mb-2">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

          <button
            className="btn-primary w-full mt-6 flex items-center justify-center gap-3"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <><span className="w-4 h-4 border-2 border-ink/30 border-t-ink rounded-full animate-spin-slow" /> Please wait...</>
            ) : mode === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
