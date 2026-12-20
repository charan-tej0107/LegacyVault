import { useQuery } from '@tanstack/react-query';
import {
  BellRing,
  CalendarClock,
  ChartColumn,
  ChartPie,
  CloudUpload,
  FileText,
  HardDrive,
  History,
  Hourglass,
  TrendingUp,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ActivityList } from '../components/dashboard/ActivityList';
import { CategoryChart, ExpiryChart, UploadsChart } from '../components/dashboard/Charts';
import { ReadinessCard } from '../components/dashboard/ReadinessCard';
import { StatCard } from '../components/dashboard/StatCard';
import { DocumentFormModal } from '../components/vault/DocumentFormModal';
import { Badge, Button, Card, CardHeader, ErrorState, FileDropzone, PageTransition, Skeleton } from '../components/ui';
import { categoryMeta, DOCUMENT_ACCEPT, MAX_DOCUMENT_MB } from '../constants';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useUtils';
import { dashboardService } from '../services';
import { cn } from '../utils/cn';
import { describeDaysLeft, formatBytes, formatDate, greeting } from '../utils/format';

function DaysPill({ days }) {
  const tone = days < 0 ? 'red' : days <= 30 ? 'amber' : 'slate';
  return <Badge tone={tone}>{describeDaysLeft(days)}</Badge>;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-16 w-80" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-64 lg:col-span-2" />
        <Skeleton className="h-64" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [upload, setUpload] = useState({ open: false, file: null });
  const [dropError, setDropError] = useState(null);
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardService.summary });

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const { readiness, stats, upcomingExpiries, upcomingReminders, recentActivity, charts } = data;
  const storagePct = Math.min(100, (stats.storage.usedBytes / stats.storage.quotaBytes) * 100);

  return (
    <PageTransition>
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm text-muted">{formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {greeting()}, {user.name.split(' ')[0]} 👋
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setUpload({ open: true, file: null })}>
            <Upload className="h-4 w-4" /> Upload document
          </Button>
          <Button variant="secondary" onClick={() => navigate('/app/reminders?new=1')}>
            <BellRing className="h-4 w-4" /> Add reminder
          </Button>
          <Button variant="secondary" onClick={() => navigate('/app/trusted-circle?new=1')}>
            <UserPlus className="h-4 w-4" /> Invite trusted contact
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ReadinessCard readiness={readiness} />
        </div>
        <Card className="flex flex-col">
          <CardHeader title="Quick upload" icon={CloudUpload} />
          <div className="flex-1">
            <FileDropzone
              file={null}
              accept={DOCUMENT_ACCEPT}
              maxSizeMb={MAX_DOCUMENT_MB}
              error={dropError}
              onError={setDropError}
              onChange={(file) => setUpload({ open: true, file })}
              hint="Drop a file and add its details"
            />
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} icon={FileText} label="Documents uploaded" value={stats.documents} to="/app/vault" sub={stats.expiredDocuments ? `${stats.expiredDocuments} expired` : 'All up to date'} />
        <StatCard index={1} icon={Users} label="Trusted Circle" value={`${stats.contacts} contact${stats.contacts === 1 ? '' : 's'}`} to="/app/trusted-circle" sub="People who can help in an emergency" />
        <StatCard index={2} icon={BellRing} label="Pending reminders" value={stats.pendingReminders} to="/app/reminders" sub="Renewals and payments due" />
        <StatCard index={3} icon={HardDrive} label="Storage" value={formatBytes(stats.storage.usedBytes)} sub={`of ${formatBytes(stats.storage.quotaBytes)}`}>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-subtle">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(storagePct, 1)}%` }} />
          </div>
        </StatCard>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader title="Upcoming expiry" icon={Hourglass} action={<Link to="/app/vault?expiry=expiring" className="text-xs font-medium text-emerald-600 hover:underline">View</Link>} />
          {upcomingExpiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Nothing is expiring soon</p>
          ) : (
            <ul className="space-y-3">
              {upcomingExpiries.map((doc) => {
                const meta = categoryMeta(doc.category);
                return (
                  <li key={doc._id} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${meta.color}14`, color: meta.color }}>
                      <meta.icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{doc.title}</span>
                      <span className="block text-xs text-muted">{formatDate(doc.expiryDate)}</span>
                    </span>
                    <DaysPill days={doc.daysLeft} />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Upcoming reminders" icon={CalendarClock} action={<Link to="/app/reminders" className="text-xs font-medium text-emerald-600 hover:underline">View</Link>} />
          {upcomingReminders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No pending reminders</p>
          ) : (
            <ul className="space-y-3">
              {upcomingReminders.map((r) => (
                <li key={r._id} className="flex items-center gap-3">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', r.priority === 'high' ? 'bg-red-500' : r.priority === 'medium' ? 'bg-amber-500' : 'bg-navy-300')} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{r.title}</span>
                    <span className="block text-xs text-muted">{formatDate(r.dueDate)}</span>
                  </span>
                  <DaysPill days={r.daysLeft} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Recent activity" icon={History} action={<Link to="/app/activity" className="text-xs font-medium text-emerald-600 hover:underline">View all</Link>} />
          <ActivityList items={recentActivity} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader title="Document categories" icon={ChartPie} />
          <CategoryChart data={charts.categories} />
        </Card>
        <Card>
          <CardHeader title="Monthly uploads" icon={TrendingUp} />
          <UploadsChart data={charts.monthlyUploads} />
        </Card>
        <Card>
          <CardHeader title="Expiring documents" icon={ChartColumn} />
          <ExpiryChart data={charts.expiring} />
        </Card>
      </div>

      <DocumentFormModal open={upload.open} initialFile={upload.file} onClose={() => setUpload({ open: false, file: null })} />
    </PageTransition>
  );
}
