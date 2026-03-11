import { useNavigate } from 'react-router-dom';

// Sidebar is controlled via window-level state for simplicity
// In a real app, use a global state manager (Zustand / Context)
export default function Sidebar() {
  const navigate = useNavigate();

  const items = [
    { icon: '✦', label: 'Plan My Trip (AI)', path: '/plan' },
    { icon: '🌍', label: 'Choose Country & City', path: '/explore' },
    { icon: '🔔', label: 'Smart Travel Alarm', path: '/alarm' },
    { icon: '📍', label: 'My Trip — Live Mode', path: '/live' },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        id="sidebar-overlay"
        onClick={() => document.getElementById('sidebar').classList.remove('translate-x-0')}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm hidden"
        style={{ display: 'none' }}
      />

      {/* Sidebar */}
      <div
        id="sidebar"
        className="fixed top-0 left-0 h-full w-72 z-50 flex flex-col pt-20 px-7 pb-7"
        style={{
          background: 'rgba(10,10,8,0.98)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(201,168,76,0.15)',
          transform: 'translateX(-100%)',
          transition: 'transform 0.4s cubic-bezier(0.25,0.46,0.45,0.94)'
        }}
      >
        <p className="font-mono text-xs tracking-widest text-mist uppercase mb-6">Navigation</p>

        <div className="flex flex-col gap-2">
          {items.map(item => (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                document.getElementById('sidebar').style.transform = 'translateX(-100%)';
              }}
              className="flex items-center gap-4 px-4 py-3 rounded border border-transparent text-left cursor-pointer transition-all duration-200 bg-transparent"
              style={{ color: 'var(--parchment)', '&:hover': { background: 'rgba(201,168,76,0.06)', borderColor: 'rgba(201,168,76,0.15)' } }}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto pt-4 border-t border-white/10">
          <p className="text-xs text-mist leading-relaxed">
            Powered by Gemini 1.5 Flash<br />
            <span className="text-gold">◆ TIE v2.0</span>
          </p>
        </div>
      </div>
    </>
  );
}
