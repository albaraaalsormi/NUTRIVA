import { motion } from 'framer-motion';
import { Home, UtensilsCrossed, Bike, BarChart3, User, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

const navItems = [
  { id: 'profile', label: 'البروفايل', icon: User },
  { id: 'progress', label: 'التتبع', icon: BarChart3 },
  { id: 'delivery', label: 'التوصيل', icon: Bike },
  { id: 'community', label: 'المجتمع', icon: Users },
  { id: 'meals', label: 'الوجبات', icon: UtensilsCrossed },
  { id: 'dashboard', label: 'الرئيسية', icon: Home },
];

export function BottomNav() {
  const { currentPage, setCurrentPage } = useApp();

  return (
    <div className="fixed bottom-0 z-40" style={{
      background: 'rgba(10,14,23,0.95)',
      backdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      width: '100%',
      maxWidth: '430px',
      left: '50%',
      transform: 'translateX(-50%)',
    }}>
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(item => {
          const isActive = currentPage === item.id;
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.85 }}
              onClick={() => setCurrentPage(item.id)}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-2xl relative"
              style={{ background: isActive ? 'rgba(0,230,118,0.1)' : 'transparent', minWidth: '48px' }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.2)' }}
                  transition={{ type: 'spring', damping: 25 }}
                />
              )}
              <div className="relative z-10">
                <item.icon size={20} color={isActive ? '#00E676' : '#4B5563'} strokeWidth={isActive ? 2.5 : 1.8} />
              </div>
              <span className="relative z-10" style={{
                color: isActive ? '#00E676' : '#4B5563',
                fontSize: '0.62rem',
                fontFamily: 'Cairo, sans-serif',
                fontWeight: isActive ? 700 : 400,
              }}>
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
