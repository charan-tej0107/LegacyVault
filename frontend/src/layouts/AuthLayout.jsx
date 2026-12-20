import { motion } from 'framer-motion';
import { Lock, ShieldCheck, Users } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { Logo } from '../components/ui';

const POINTS = [
  { icon: Lock, text: 'Your documents are private to your account' },
  { icon: Users, text: 'Keep your Trusted Circle one tap away' },
  { icon: ShieldCheck, text: 'Know exactly how prepared you are' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
          >
            <Outlet />
          </motion.div>
        </div>
        <p className="text-xs text-muted">© {new Date().getFullYear()} LegacyVault</p>
      </div>

      <div className="relative hidden overflow-hidden bg-navy-900 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-semibold tracking-wider text-emerald-400 uppercase">LegacyVault</p>
          <h2 className="mt-4 max-w-md text-4xl font-semibold tracking-tight text-white">
            Secure your digital legacy. Protect what matters most.
          </h2>
          <ul className="mt-10 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-navy-100">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <Icon className="h-4 w-4 text-emerald-400" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
