import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 transition-all duration-300"
      style={{
        padding: scrolled ? '14px 40px' : '20px 40px',
        background: scrolled
          ? 'rgba(13,12,10,0.98)'
          : 'linear-gradient(180deg, rgba(13,12,10,0.95) 0%, transparent 100%)',
        backdropFilter: 'blur(12px)',
        borderBottom: scrolled ? '1px solid rgba(201,168,76,0.2)' : '1px solid rgba(201,168,76,0.1)',
      }}
    >
      {/* Logo */}
      <Link to="/" className="font-serif font-light text-2xl tracking-widest text-parchment no-underline">
        T<span className="text-gold">I</span>E
      </Link>

      {/* Nav links */}
      <ul className="hidden md:flex gap-1 items-center list-none m-0 p-0">
        {[
          { label: 'Plan Trip', to: '/plan' },
          { label: 'Destinations', to: '/explore' },
          { label: 'Alarm', to: '/alarm' },
          { label: 'Live Mode', to: '/live' },
        ].map(link => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="font-mono text-xs tracking-widest uppercase text-mist no-underline px-4 py-2 rounded-sm transition-all duration-200 hover:text-gold"
              style={{ '&:hover': { background: 'rgba(201,168,76,0.06)' } }}
            >
              {link.label}
            </Link>
          </li>
        ))}
        {user ? (
          <li>
            <button
              onClick={() => { logout(); navigate('/'); }}
              className="font-mono text-xs tracking-widest uppercase text-mist px-4 py-2 rounded-sm transition-all duration-200 hover:text-gold bg-transparent border-0 cursor-pointer"
            >
              Logout ({user.name})
            </button>
          </li>
        ) : (
          <li>
            <Link
              to="/login"
              className="font-mono text-xs tracking-widest uppercase text-ink bg-gold px-5 py-2 rounded-sm transition-all duration-200 hover:bg-gold-light no-underline"
            >
              Sign In
            </Link>
          </li>
        )}
        <li>
          <Link
            to="/plan"
            className="font-mono text-xs tracking-widest uppercase text-ink bg-gold px-5 py-2 rounded-sm transition-all duration-200 hover:bg-gold-light no-underline ml-2"
          >
            Start Planning →
          </Link>
        </li>
      </ul>
    </nav>
  );
}
