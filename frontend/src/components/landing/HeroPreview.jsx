import { BellRing, FileText, HeartPulse, IdCard, ShieldCheck, Users } from 'lucide-react';

/** Static product mock used on the landing page (hero + screenshots). */
export function HeroPreview() {
  return (
    <div className="relative rounded-2xl border border-white/10 bg-navy-900/60 p-2 shadow-2xl shadow-emerald-900/30 backdrop-blur">
      <div className="flex gap-1.5 px-2 pt-1 pb-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
      </div>
      <div className="grid gap-3 rounded-xl bg-[#f6f7f9] p-4 text-navy-900 sm:grid-cols-3">
        <div className="rounded-xl bg-white p-4 shadow-sm sm:col-span-2">
          <p className="text-[10px] font-semibold tracking-wider text-emerald-600 uppercase">Legacy readiness</p>
          <div className="mt-2 flex items-center gap-4">
            <div className="relative h-20 w-20">
              <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#eef1f4" strokeWidth="4" />
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeDasharray="97.4" strokeDashoffset="17.5" />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">82%</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold">You’re getting there</p>
              <p className="rounded-md border border-gray-200 px-2 py-1 text-gray-600">Add one more trusted contact</p>
              <p className="rounded-md border border-gray-200 px-2 py-1 text-gray-600">Upload insurance document</p>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl bg-white p-3 shadow-sm">
            <p className="text-[10px] text-gray-500">Trusted Circle</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
              <Users className="h-4 w-4 text-emerald-600" /> 4 contacts
            </p>
          </div>
          <div className="rounded-xl bg-white p-3 shadow-sm">
            <p className="text-[10px] text-gray-500">Storage</p>
            <p className="mt-1 text-sm font-semibold">2.4 GB used</p>
            <div className="mt-1.5 h-1 rounded-full bg-gray-100">
              <div className="h-1 w-1/3 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-3 shadow-sm sm:col-span-3">
          <p className="mb-2 text-[10px] font-semibold text-gray-500">Upcoming expiry</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { icon: IdCard, title: 'Passport', meta: '45 days left', tone: 'text-gray-600 bg-gray-100' },
              { icon: ShieldCheck, title: 'Insurance', meta: '18 days left', tone: 'text-amber-700 bg-amber-50' },
              { icon: BellRing, title: 'Property tax', meta: 'Due in 9 days', tone: 'text-amber-700 bg-amber-50' },
            ].map(({ icon: Icon, title, meta, tone }) => (
              <div key={title} className="flex items-center gap-2 rounded-lg border border-gray-100 px-2 py-1.5">
                <Icon className="h-4 w-4 text-emerald-600" />
                <span className="flex-1 text-xs font-medium">{title}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${tone}`}>{meta}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute -bottom-6 -left-6 hidden items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-navy-900 shadow-elevated md:flex">
        <HeartPulse className="h-4 w-4 text-rose-500" /> Medical profile updated
      </div>
      <div className="absolute -top-5 -right-5 hidden items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-navy-900 shadow-elevated md:flex">
        <FileText className="h-4 w-4 text-emerald-600" /> Passport uploaded
      </div>
    </div>
  );
}
