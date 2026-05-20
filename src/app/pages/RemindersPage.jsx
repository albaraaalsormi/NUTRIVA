import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Plus, X, Check, Clock } from 'lucide-react';

const defaultReminders = [
  { id: 1, title: 'وجبة الفطور', time: '8:00 ص', repeat: 'يومياً', icon: '🌅', enabled: true, color: '#FFD93D' },
  { id: 2, title: 'وجبة الغداء', time: '1:00 م', repeat: 'يومياً', icon: '☀️', enabled: true, color: '#00E676' },
  { id: 3, title: 'وجبة العشاء', time: '7:00 م', repeat: 'يومياً', icon: '🌙', enabled: true, color: '#6C63FF' },
  { id: 4, title: 'شرب الماء 💧', time: 'كل ساعتين', repeat: 'كل ساعتين', icon: '💧', enabled: true, color: '#38BDF8' },
  { id: 5, title: 'تسجيل الوزن', time: '9:00 ص', repeat: 'كل سبت', icon: '⚖️', enabled: false, color: '#A78BFA' },
];

function AddReminderModal({ onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [repeat, setRepeat] = useState('يومياً');

  const icons = ['🍽️', '💪', '💊', '🏃', '🧘', '🥗', '🫀', '🩺'];
  const [selectedIcon, setSelectedIcon] = useState('🍽️');

  const save = () => {
    if (!title.trim() || !time.trim()) return;
    onAdd({
      id: Date.now(), title: title.trim(), time: time.trim(), repeat, icon: selectedIcon,
      enabled: true, color: '#00E676',
    });
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25 }}
        className="w-full rounded-t-3xl p-6 pb-10"
        style={{ background: '#1A1F2E', maxWidth: '430px', margin: '0 auto' }}>
        <div className="flex justify-center mb-4">
          <div className="w-12 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.2)' }} />
        </div>
        <div className="flex items-center justify-between mb-5">
          <button onClick={onClose}><X size={22} color="#9CA3AF" /></button>
          <h3 style={{ color: '#fff', fontFamily: 'Cairo, sans-serif', fontWeight: 700 }}>إضافة تذكير جديد 🔔</h3>
          <button onClick={save}><Check size={22} color="#00E676" /></button>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap justify-end">
          {icons.map(ic => (
            <button key={ic} onClick={() => setSelectedIcon(ic)}
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: selectedIcon === ic ? 'rgba(0,230,118,0.15)' : 'rgba(10,14,23,0.6)', border: `2px solid ${selectedIcon === ic ? '#00E676' : 'rgba(255,255,255,0.08)'}`, fontSize: '1.3rem' }}>
              {ic}
            </button>
          ))}
        </div>

        <div className="mb-4">
          <label style={{ color: '#9CA3AF', fontSize: '0.8rem', fontFamily: 'Cairo, sans-serif', display: 'block', marginBottom: '0.3rem' }}>عنوان التذكير</label>
          <input type="text" placeholder="مثال: تناول الدواء" value={title} onChange={e => setTitle(e.target.value)}
            className="w-full py-3 pr-4 pl-4 rounded-xl outline-none"
            style={{ background: 'rgba(10,14,23,0.8)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontFamily: 'Cairo, sans-serif', direction: 'rtl' }} />
        </div>

        <div className="mb-4">
          <label style={{ color: '#9CA3AF', fontSize: '0.8rem', fontFamily: 'Cairo, sans-serif', display: 'block', marginBottom: '0.3rem' }}>الوقت</label>
          <input type="text" placeholder="مثال: 8:00 ص" value={time} onChange={e => setTime(e.target.value)}
            className="w-full py-3 pr-4 pl-4 rounded-xl outline-none"
            style={{ background: 'rgba(10,14,23,0.8)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', fontFamily: 'Cairo, sans-serif', direction: 'rtl' }} />
        </div>

        <div className="mb-4">
          <label style={{ color: '#9CA3AF', fontSize: '0.8rem', fontFamily: 'Cairo, sans-serif', display: 'block', marginBottom: '0.3rem' }}>التكرار</label>
          <div className="flex gap-2 flex-wrap justify-end">
            {['يومياً', 'أسبوعياً', 'كل ساعة', 'مرة واحدة'].map(opt => (
              <button key={opt} onClick={() => setRepeat(opt)}
                className="px-3 py-1.5 rounded-xl"
                style={{ background: repeat === opt ? 'rgba(0,230,118,0.15)' : 'rgba(10,14,23,0.6)', border: `1px solid ${repeat === opt ? '#00E676' : 'rgba(255,255,255,0.08)'}`, color: repeat === opt ? '#00E676' : '#9CA3AF', fontFamily: 'Cairo, sans-serif', fontSize: '0.82rem' }}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function RemindersPage() {
  const [reminders, setReminders] = useState(defaultReminders);
  const [showAdd, setShowAdd] = useState(false);

  const toggle = (id) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const remove = (id) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleAdd = (r) => {
    setReminders(prev => [...prev, r]);
  };

  const enabled = reminders.filter(r => r.enabled).length;

  return (
    <div className="min-h-screen pb-24" style={{ background: '#0A0E17', fontFamily: 'Cairo, sans-serif' }}>
      <div className="px-5 pt-12 pb-4 flex items-center justify-between">
        <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowAdd(true)}
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.2)' }}>
          <Plus size={20} color="#00E676" />
        </motion.button>
        <div className="text-right">
          <h2 style={{ color: '#fff', fontWeight: 800, fontSize: '1.4rem' }}>التذكيرات 🔔</h2>
          <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>{enabled} تذكير نشط</p>
        </div>
        <div className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.15)' }}>
          <Bell size={18} color="#00E676" />
        </div>
      </div>

      <div className="mx-5 mb-5 p-4 rounded-2xl flex items-center justify-between"
        style={{ background: 'rgba(26,31,46,0.9)', border: '1px solid rgba(0,230,118,0.1)' }}>
        <div className="flex flex-col items-center">
          <span style={{ color: '#FF6B6B', fontWeight: 700, fontFamily: 'Cairo, sans-serif', fontSize: '1.3rem' }}>
            {reminders.filter(r => !r.enabled).length}
          </span>
          <span style={{ color: '#6B7280', fontSize: '0.7rem', fontFamily: 'Cairo, sans-serif' }}>معطّل</span>
        </div>
        <div className="flex flex-col items-center">
          <span style={{ color: '#00E676', fontWeight: 700, fontFamily: 'Cairo, sans-serif', fontSize: '1.3rem' }}>{enabled}</span>
          <span style={{ color: '#6B7280', fontSize: '0.7rem', fontFamily: 'Cairo, sans-serif' }}>نشط</span>
        </div>
        <div className="flex flex-col items-center">
          <span style={{ color: '#fff', fontWeight: 700, fontFamily: 'Cairo, sans-serif', fontSize: '1.3rem' }}>{reminders.length}</span>
          <span style={{ color: '#6B7280', fontSize: '0.7rem', fontFamily: 'Cairo, sans-serif' }}>المجموع</span>
        </div>
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,230,118,0.1)' }}>
          <Bell size={20} color="#00E676" />
        </div>
      </div>

      <div className="px-5 flex flex-col gap-3">
        {reminders.map(reminder => (
          <motion.div key={reminder.id} layout
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="p-4 rounded-2xl flex items-center gap-3"
            style={{ background: 'rgba(26,31,46,0.9)', border: `1px solid ${reminder.enabled ? reminder.color + '25' : 'rgba(255,255,255,0.06)'}`, opacity: reminder.enabled ? 1 : 0.5 }}>

            <motion.button whileTap={{ scale: 0.9 }} onClick={() => remove(reminder.id)}
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(255,107,107,0.1)' }}>
              <X size={14} color="#FF6B6B" />
            </motion.button>

            <div className="flex-1 text-right">
              <div className="flex items-center gap-2 justify-end">
                <h4 style={{ color: '#fff', fontFamily: 'Cairo, sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>
                  {reminder.title}
                </h4>
                <span style={{ fontSize: '1.2rem' }}>{reminder.icon}</span>
              </div>
              <div className="flex items-center gap-3 justify-end mt-0.5">
                <span style={{ color: '#6B7280', fontSize: '0.75rem', fontFamily: 'Cairo, sans-serif' }}>
                  🔄 {reminder.repeat}
                </span>
                <div className="flex items-center gap-1">
                  <span style={{ color: reminder.enabled ? reminder.color : '#4B5563', fontSize: '0.78rem', fontFamily: 'Cairo, sans-serif', fontWeight: 600 }}>
                    {reminder.time}
                  </span>
                  <Clock size={12} color={reminder.enabled ? reminder.color : '#4B5563'} />
                </div>
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.9 }} onClick={() => toggle(reminder.id)}
              className="relative flex-shrink-0"
              style={{ width: 48, height: 26 }}>
              <div className="w-full h-full rounded-full"
                style={{ background: reminder.enabled ? reminder.color : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
              <motion.div
                animate={{ right: reminder.enabled ? 3 : undefined, left: reminder.enabled ? undefined : 3 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                className="absolute top-1 w-4.5 h-4.5 rounded-full"
                style={{ width: 18, height: 18, top: 4, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)' }} />
            </motion.button>
          </motion.div>
        ))}
      </div>

      <div className="mx-5 mt-4">
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowAdd(true)}
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2"
          style={{ background: 'rgba(26,31,46,0.9)', border: '1px dashed rgba(0,230,118,0.3)', color: '#00E676', fontFamily: 'Cairo, sans-serif', fontWeight: 700 }}>
          <Plus size={18} />
          <span>إضافة تذكير مخصص</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {showAdd && <AddReminderModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />}
      </AnimatePresence>
    </div>
  );
}
