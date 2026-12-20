import { Area, AreaChart, Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DOCUMENT_CATEGORIES } from '../../constants';
import { palette } from '../../theme';

const tooltipProps = {
  cursor: { fill: 'var(--lv-subtle)' },
  contentStyle: {
    background: 'var(--lv-surface)',
    border: '1px solid var(--lv-line)',
    borderRadius: 12,
    fontSize: 12,
    color: 'var(--lv-ink)',
  },
  itemStyle: { color: 'var(--lv-ink)' },
  labelStyle: { color: 'var(--lv-muted)' },
};
const axisProps = { tickLine: false, axisLine: false, tick: { fontSize: 12, fill: 'var(--lv-muted)' } };

const EmptyChart = ({ text }) => <div className="flex h-56 items-center justify-center text-sm text-muted">{text}</div>;

export function CategoryChart({ data }) {
  const rows = data
    .filter((d) => d.count > 0)
    .map((d) => {
      const meta = DOCUMENT_CATEGORIES.find((c) => c.value === d.category);
      return { name: meta.label, value: d.count, color: meta.color };
    });
  if (!rows.length) return <EmptyChart text="Upload documents to see categories" />;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-44 w-44 shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80} paddingAngle={3} stroke="none">
              {rows.map((r) => (
                <Cell key={r.name} fill={r.color} />
              ))}
            </Pie>
            <Tooltip {...tooltipProps} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.color }} />
            <span className="flex-1 truncate text-muted">{r.name}</span>
            <span className="font-medium text-ink">{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function UploadsChart({ data }) {
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="uploadsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.emerald} stopOpacity={0.3} />
              <stop offset="100%" stopColor={palette.emerald} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="month" {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip {...tooltipProps} cursor={{ stroke: 'var(--lv-line)' }} />
          <Area type="monotone" dataKey="count" name="Uploads" stroke={palette.emerald} strokeWidth={2.5} fill="url(#uploadsFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const EXPIRY_COLORS = [palette.red, palette.amber, palette.sky, palette.emerald];

export function ExpiryChart({ data }) {
  if (!data.some((d) => d.count > 0)) return <EmptyChart text="Add expiry dates to documents to track them here" />;
  return (
    <div className="h-56">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <XAxis dataKey="label" {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip {...tooltipProps} />
          <Bar dataKey="count" name="Documents" radius={[8, 8, 0, 0]} maxBarSize={48}>
            {data.map((d, i) => (
              <Cell key={d.label} fill={EXPIRY_COLORS[i]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
