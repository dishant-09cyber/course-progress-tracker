import { useEffect, useRef, useState } from 'react';

export type Topic = { id: string; title: string; unit: string; planned: number; week: number; status: string; reason?: string | null };
export type Course = { name: string; code: string; start: string; weeks: number };
const paths: Record<string, string> = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  book: 'M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v16h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3z M12 6v16',
  calendar: 'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z',
  check: 'm5 12 4 4L19 6', chart: 'M4 3v17h17 M8 15v-4 M13 15V7 M18 15V4',
  settings: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z',
  chevron: 'm9 5 7 7-7 7', down: 'm6 9 6 6 6-6', plus: 'M12 5v14 M5 12h14',
  arrow: 'M4 12h16 m-6-6 6 6-6 6', clock: 'M12 8v4l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  alert: 'm12 3 10 18H2z M12 9v5 M12 17v1', search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  upload: 'M12 16V3 m-5 5 5-5 5 5 M4 16v5h16v-5', download: 'M12 3v13 m-5-5 5 5 5-5 M4 17v4h16v-4',
  edit: 'm15 4 5 5 M4 20l5-1L21 7l-5-5L4 14z', trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  close: 'm6 6 12 12 M6 18 18 6', menu: 'M3 6h18 M3 12h18 M3 18h18', help: 'M9 9a3 3 0 1 1 4 3c-1 0-1 2-1 2 M12 17v1 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  moon: 'M20.9 13a9 9 0 0 1-9.9-9.9A9 9 0 1 0 20.9 13Z',
  sun: 'M12 3V1 M12 23v-2 M3 12H1 M23 12h-2 M5.6 5.6 4.2 4.2 M19.8 19.8l-1.4-1.4 M5.6 18.4l-1.4 1.4 M19.8 4.2l-1.4 1.4 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
};
function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.book} /></svg>;
}
const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';
const primary = `${button} bg-indigo-600 text-white hover:bg-indigo-700`;
const secondary = `${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
const input = 'min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';
const panel = 'rounded-xl border border-slate-200 bg-white shadow-[0_2px_4px_0_rgba(15,23,42,0.02)]';
function Badge({ status }: { status: string }) {
  const colors: Record<string, string> = { Completed: 'bg-emerald-50 text-emerald-700', 'On track': 'bg-emerald-50 text-emerald-700', Rescheduled: 'bg-amber-50 text-amber-800', Overdue: 'bg-red-50 text-red-700', BEHIND: 'bg-red-50 text-red-700', Upcoming: 'bg-slate-100 text-slate-600', 'In progress': 'bg-indigo-50 text-indigo-700' };
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${colors[status] || colors.Upcoming}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>;
}
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const root = ref.current!;
    const focusable = () => Array.from(root.querySelectorAll<HTMLElement>('button,input,select,textarea,[tabindex="0"]'));
    focusable()[0]?.focus();
    function key(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); if (e.key === 'Tab') { const els = focusable(); const first = els[0], last = els[els.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } }
    root.addEventListener('keydown', key); return () => { root.removeEventListener('keydown', key); previous?.focus(); };
  }, []);
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-5 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}><div ref={ref} role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`${panel} w-full max-w-md p-6`}><div className="mb-6 flex items-center justify-between"><h2 id="modal-title" className="text-xl font-semibold">{title}</h2><button className={button + ' px-2'} aria-label="Close dialog" onClick={onClose}><Icon name="close" /></button></div>{children}</div></div>;
}
function readSaved<T,>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch { return fallback; } }
const nav = [['Dashboard', 'grid'], ['Course Setup', 'book'], ['Weekly Plan', 'calendar'], ['Update Progress', 'check'], ['Plan vs Actual', 'chart'], ['Settings', 'settings']];
const darkSurfaces = `
  dark:bg-slate-950 dark:text-slate-100 dark:scheme-dark
  dark:[&_.bg-white]:bg-slate-900
  dark:[&_.bg-slate-50]:bg-slate-800
  dark:[&_.bg-slate-50\\/60]:bg-slate-800/60
  dark:[&_.bg-slate-100]:bg-slate-800
  dark:[&_.bg-slate-200]:bg-slate-700
  dark:[&_.border-slate-100]:border-slate-800
  dark:[&_.border-slate-200]:border-slate-700
  dark:[&_.text-slate-500]:text-slate-300
  dark:[&_.text-slate-600]:text-slate-300
  dark:[&_.text-slate-700]:text-slate-200
  dark:[&_.hover\\:bg-slate-50:hover]:bg-slate-800
  dark:[&_.bg-indigo-50]:bg-indigo-950
  dark:[&_.bg-indigo-50\\/60]:bg-indigo-950/60
  dark:[&_.border-indigo-100]:border-indigo-900
  dark:[&_.text-indigo-600]:text-indigo-300
  dark:[&_.text-indigo-700]:text-indigo-300
  dark:[&_.text-indigo-800]:text-indigo-200
  dark:[&_.bg-emerald-50]:bg-emerald-950
  dark:[&_.text-emerald-700]:text-emerald-300
  dark:[&_.bg-amber-50]:bg-amber-950
  dark:[&_.text-amber-700]:text-amber-300
  dark:[&_.text-amber-800]:text-amber-200
  dark:[&_.bg-red-50]:bg-red-950
  dark:[&_.bg-red-50\\/40]:bg-red-950/40
  dark:[&_.bg-red-50\\/50]:bg-red-950/50
  dark:[&_.bg-red-100]:bg-red-950
  dark:[&_.border-red-100]:border-red-900
  dark:[&_.border-red-200]:border-red-900
  dark:[&_.text-red-600]:text-red-300
  dark:[&_.text-red-700]:text-red-300
  dark:[&_svg_text]:fill-slate-300
  dark:[&_svg_line]:stroke-slate-700
  dark:[&_rect[fill='#f3f4ff']]:fill-indigo-950
  dark:[&_circle[stroke='#eef0fa']]:stroke-slate-700
  dark:[&_option]:bg-slate-900
`;
export type Workspace = { course: Course; topics: Topic[] };

const isDemo = import.meta.env.MODE === 'demo';

async function requestWorkspace(data?: Record<string, unknown>, signal?: AbortSignal): Promise<Workspace> {
  if (isDemo) {
    const { demoWorkspace } = await import('./demo');
    return demoWorkspace(data);
  }

  const response = await fetch('/api/workspace', {
    signal,
    ...(data && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  });
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('Could not connect to the course tracker backend.');
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The request failed.');
  return result;
}

export default function App() {
  const [initial, setInitial] = useState<Workspace | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    requestWorkspace(undefined, controller.signal).then(setInitial).catch(error => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [attempt]);

  if (initial) return <Tracker initial={initial} />;
  return <main className="mx-auto max-w-xl p-8">
    <h1 className="text-xl font-semibold">Course Progress Tracker</h1>
    {error ? <>
      <p role="alert" className="my-4">{error}</p>
      <button className={primary} onClick={() => { setError(''); setAttempt(n => n + 1); }}>Retry</button>
    </> : <p role="status" className="my-4">Loading course…</p>}
  </main>;
}

function Tracker({ initial }: { initial: Workspace }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readSaved('cpt-theme', 'light'));
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem('cpt-theme', JSON.stringify(theme)); } catch { /* Theme still works for this session. */ }
  }, [theme]);
  const [view, setView] = useState('Dashboard');
  const [course, setCourse] = useState(initial.course);
  const [draft, setDraft] = useState(course);
  const [topics, setTopics] = useState(initial.topics);
  const [currentWeek, setCurrentWeek] = useState(() => {
    if (isDemo) return Math.min(4, initial.course.weeks);
    const today = new Date();
    const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const week = Math.floor((day - Date.parse(initial.course.start)) / 604800000) + 1;
    return Math.max(1, Math.min(initial.course.weeks, week || 1));
  });
  const [status, setStatus] = useState('All statuses');
  const [weekFilter, setWeekFilter] = useState('All weeks');
  const [search, setSearch] = useState('');
  const [chartRange, setChartRange] = useState('8');
  const [openWeek, setOpenWeek] = useState(3);
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState<{ type: string; topic?: Topic; week?: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  async function save(data: Record<string, unknown>, message: string) {
    if (saving.current) return false;
    saving.current = true;
    try {
      const next = await requestWorkspace(data);
      const changedCourse = data.action === 'course';
      setCourse(next.course);
      setTopics(next.topics);
      setCurrentWeek(week => Math.min(week, next.course.weeks));
      if (changedCourse) setDraft(next.course);
      setToast(message);
      return true;
    } catch (error) {
      setToast(error instanceof Error ? error.message : 'The change could not be saved.');
      return false;
    } finally {
      saving.current = false;
    }
  }
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 4500); return () => clearTimeout(timer); } }, [toast]);
  const effective = (t: Topic) => {
    if (t.status === 'Completed') return 'Completed';
    if (t.week < currentWeek) return 'Overdue';
    return t.status === 'Rescheduled' ? 'Rescheduled' : 'Upcoming';
  };
  const completed = topics.filter(t => effective(t) === 'Completed').length;
  const overdue = topics.filter(t => effective(t) === 'Overdue');
  const rescheduled = topics.filter(t => t.status === 'Rescheduled').length;
  const coverage = topics.length ? Math.round(completed / topics.length * 100) : 0;
  const weeks = Array.from({ length: course.weeks }, (_, i) => i + 1);
  const weekStats = (week: number) => {
    const items = topics.filter(t => t.planned === week);
    return { planned: items.length, completed: items.filter(t => t.status === 'Completed').length, rescheduled: items.filter(t => t.status === 'Rescheduled').length, overdue: items.filter(t => effective(t) === 'Overdue').length };
  };
  function navigate(next: string) { setView(next); setMobile(false); }
  function showOverdue(week = 'All weeks') { setStatus('Overdue'); setWeekFilter(week); setSearch(''); navigate('Update Progress'); }
  function finish(id: string) {
    void save({ action: 'complete', id }, 'Topic marked as completed.');
  }
  function exportCsv() {
    const rows = [['Topic', 'Unit', 'Planned week', 'Current week', 'Status'], ...topics.map(t => [t.title, t.unit, t.planned, t.week, effective(t)])];
    const url = URL.createObjectURL(new Blob([rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
    const link = document.createElement('a'); link.href = url; link.download = `${course.code}-progress.csv`; link.click(); URL.revokeObjectURL(url); setToast('Course progress exported.');
  }
  async function importCsv(file?: File) {
    if (!file) return;
    try {
      await save({ action: 'import', csv: await file.text() }, 'Topics imported into the course.');
    } catch {
      setToast('Could not read the CSV file.');
    }
  }
  const filtered = topics.filter(t => (status === 'All statuses' || effective(t) === status) && (weekFilter === 'All weeks' || t.planned === Number(weekFilter)) && t.title.toLowerCase().includes(search.toLowerCase()));
  const pageDescriptions: Record<string, string> = { Dashboard: 'A clear view of your teaching progress. Keep every week on track.', 'Course Setup': 'Set the foundation for a well-planned semester.', 'Weekly Plan': 'A little planning today. A smoother semester ahead.', 'Update Progress': 'Capture what’s completed and keep your plan up to date.', 'Plan vs Actual': 'See where your teaching plan meets reality.', Settings: 'Manage your course data and workspace preferences.' };
  return <div className={`min-h-screen overflow-x-hidden bg-[#f8fafc] font-sans text-sm text-slate-800 ${darkSurfaces}`}>
    {mobile && <div className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" onClick={() => setMobile(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[244px] flex-col border-r border-slate-200 bg-white px-4 py-8 transition-transform lg:translate-x-0 ${mobile ? 'translate-x-0' : '-translate-x-full'}`}>
      <a href="#" onClick={e => { e.preventDefault(); navigate('Dashboard'); }} className="mb-10 flex items-center gap-3 px-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><Icon name="book" /></span><span className="text-xl font-bold tracking-tight">Course<span className="text-indigo-600">Track</span><span className="block text-xs font-normal tracking-normal text-slate-500">A little clarity. A lot of progress.</span></span></a>
      <button
        type="button"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-pressed={theme === 'dark'}
        aria-label="Dark mode"
        className={`${secondary} mb-5 w-full justify-between`}
      >
        <span className="flex items-center gap-3"><Icon name={theme === 'dark' ? 'moon' : 'sun'} />Dark mode</span>
        <span aria-hidden="true" className={`flex h-6 w-10 items-center rounded-full p-1 ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-200'}`}>
          <span className={`h-4 w-4 rounded-full bg-white transition-transform motion-reduce:transition-none ${theme === 'dark' ? 'translate-x-4' : ''}`} />
        </span>
      </button>
      <p className="mb-3 px-4 text-xs font-semibold tracking-[0.12em] text-slate-500">WORKSPACE</p>
      <nav aria-label="Main navigation" className="space-y-1.5">{nav.map(([label, icon]) => <button key={label} onClick={() => navigate(label)} aria-current={view === label ? 'page' : undefined} className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-4 text-left font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${view === label ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}><Icon name={icon} />{label}{view === label && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />}</button>)}</nav>
      <div className="mt-auto"><div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4"><span className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-indigo-600"><Icon name="help" /></span><p className="font-semibold">Make every week count</p><p className="mt-2 text-sm leading-6 text-slate-600">A small update today keeps your course on track.</p><button onClick={() => navigate('Update Progress')} className="mt-2 flex min-h-11 items-center gap-2 font-medium text-indigo-700">Update progress <Icon name="arrow" className="h-4 w-4" /></button></div><div className="flex items-center gap-3 border-t border-slate-100 px-2 pt-5"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eae8f6] font-semibold text-indigo-800">AJ</div><div><p className="font-semibold">Alex Johnson</p><p className="text-xs text-slate-500">Instructor workspace</p></div></div></div>
    </aside>
    <div className="lg:ml-[244px]">
      <header className="flex min-h-[88px] flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 md:px-9">
        <div className="flex min-w-0 items-center gap-3"><button className={`${secondary} px-2 lg:hidden`} aria-label="Open navigation" onClick={() => setMobile(true)}><Icon name="menu" /></button><div className="hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 md:flex"><Icon name="book" /></div><div className="min-w-0"><div className="flex items-center gap-3"><select aria-label="Select course" className="max-w-[220px] appearance-none truncate bg-transparent font-semibold outline-none md:max-w-[420px]" value={course.code} onChange={() => {}}><option value={course.code}>{course.name}</option></select><Icon name="down" className="h-4 w-4" /></div><p className="mt-1 text-xs text-slate-500">{course.code}<span className="mx-2">·</span>Semester 1, 2026</p></div></div>
        <div className="flex items-center gap-4"><div className="flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3"><span className="text-slate-500">Current week</span><select aria-label="Current week" className="bg-transparent font-semibold outline-none" value={currentWeek} onChange={e => setCurrentWeek(Number(e.target.value))}>{weeks.map(w => <option key={w} value={w}>Week {w}</option>)}</select></div><span className="hidden h-7 border-l border-slate-200 xl:block" /><button className="hidden min-h-11 items-center px-2 text-slate-500 xl:flex" aria-label="Notifications" onClick={() => setToast('You’re all caught up. No new notifications.')}><Icon name="bell" /></button></div>
      </header>
      <main className="mx-auto max-w-[1600px] p-5 md:p-9">
        {isDemo && <p className="mb-4 rounded-lg bg-indigo-50 px-4 py-3 text-indigo-800">Interactive demo · Changes are saved in this browser.</p>}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs text-slate-500"><span>Workspace</span><Icon name="chevron" className="h-3 w-3" /><span className="text-slate-700">{view}</span></div><h1 className="text-[28px] font-semibold tracking-tight">{view === 'Dashboard' ? 'Your course, at a glance' : view === 'Plan vs Actual' ? 'Plan vs Actual Report' : view}</h1><p className="mt-1.5 text-slate-500">{pageDescriptions[view]}</p></div><div className="flex gap-3">{view === 'Dashboard' && <><button className={secondary} onClick={exportCsv}><Icon name="download" className="h-4 w-4" />Export report</button><button className={primary} onClick={() => { setStatus('All statuses'); navigate('Update Progress'); }}><Icon name="plus" className="h-4 w-4" />Update progress</button></>}</div></div>
        {view === 'Dashboard' && <>
          <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[
            ['Coverage', `${coverage}%`, 'of the entire course completed', 'chart', 'text-indigo-600 bg-indigo-50'],
            ['Topics completed', `${completed}`, `out of ${topics.length} planned topics`, 'check', 'text-emerald-700 bg-emerald-50'],
            ['Overdue topics', `${overdue.length}`.padStart(2, '0'), 'needs a little attention', 'alert', 'text-red-600 bg-red-50'],
            ['Rescheduled topics', `${rescheduled}`.padStart(2, '0'), 'moved to a later week', 'clock', 'text-amber-700 bg-amber-50'],
          ].map(([label, value, desc, icon, color]) => <div key={label} className={`${panel} p-5`}><div className="mb-4 flex items-center justify-between"><span className="font-medium text-slate-600">{label}</span><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}><Icon name={icon} className="h-[18px] w-[18px]" /></span></div><div className="flex items-baseline gap-2"><span className="text-[32px] font-semibold leading-none tracking-tight">{value}</span>{label === 'Topics completed' && <span className="text-slate-500">/ {topics.length}</span>}</div><p className="mt-3 text-xs text-slate-500">{desc}</p></div>)}</div>
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.95fr)_minmax(290px,1fr)]">
            <section className={`${panel} min-w-0 p-6`}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold">Weekly teaching progress</h2><p className="mt-1 text-sm text-slate-500">Your planned topics, compared to what’s done.</p></div><select className="min-h-11 rounded-lg border border-slate-200 px-2 text-xs" aria-label="Chart time range" value={chartRange} onChange={e => setChartRange(e.target.value)}><option value="8">First 8 weeks</option><option value={course.weeks}>All {course.weeks} weeks</option></select></div>
              <div className="mb-3 mt-6 flex flex-wrap items-center gap-5 text-xs text-slate-600"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-indigo-200" />Planned topics</span><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />Completed topics</span></div>
              <div className="overflow-x-auto"><svg viewBox="0 0 650 258" className="mt-2 min-w-[480px] w-full" role="img" aria-label={`Planned versus completed topics for ${chartRange} weeks. ${completed} of ${topics.length} topics completed.`}>
                {[0, 1, 2, 3, 4].map(v => <g key={v}><line x1="30" x2="640" y1={210 - v * 45} y2={210 - v * 45} stroke="#edf0f5" strokeDasharray={v ? '4 4' : ''} /><text x="10" y={214 - v * 45} fill="#64748b" fontSize="12">{v}</text></g>)}
                {weeks.slice(0, Number(chartRange)).map((w, i, all) => { const s = weekStats(w); const step = 600 / all.length; const x = 40 + i * step; const width = Math.min(22, step / 3); return <g key={w}>{w === currentWeek && <rect x={x - 5} y="20" width={step - 5} height="194" fill="#f3f4ff" rx="6" />}<rect x={x + step / 2 - width - 3} y={210 - s.planned * 45} width={width} height={s.planned * 45} rx="3" fill="#c7d2fe" /><rect x={x + step / 2 + 1} y={210 - s.completed * 45} width={width} height={s.completed * 45} rx="3" fill="#6366f1" /><text x={x + step / 2} y="238" textAnchor="middle" fontSize="12" fill={w === currentWeek ? '#4f46e5' : '#64748b'}>{all.length > 8 ? `W${w}` : `Week ${w}`}</text></g>; })}
              </svg></div><div className="mt-1 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />You’re in Week {currentWeek} of {course.weeks}. Every topic counts.</div>
            </section>
            <section className={`${panel} p-6`}><h2 className="text-base font-semibold">Overall coverage</h2><p className="mt-1 text-slate-500">Small steps. Steady progress.</p><div className="relative mx-auto my-6 h-44 w-44"><svg viewBox="0 0 180 180" role="img" aria-label={`${coverage}% overall course coverage`} className="h-full w-full -rotate-90"><circle cx="90" cy="90" r="76" fill="none" stroke="#eef0fa" strokeWidth="13" /><circle cx="90" cy="90" r="76" fill="none" stroke="#6366f1" strokeWidth="13" strokeLinecap="round" strokeDasharray={`${coverage / 100 * 477.5} 477.5`} /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-4xl font-semibold tracking-tight">{coverage}%</span><span className="mt-1 text-xs text-slate-500">course completed</span></div></div><div className="flex justify-between border-b border-slate-100 pb-3 text-sm"><span className="flex items-center gap-2 text-slate-600"><i className="h-2 w-2 rounded-full bg-indigo-500" />Completed</span><span className="font-semibold">{completed} topics</span></div><div className="mt-3 flex justify-between text-sm"><span className="flex items-center gap-2 text-slate-600"><i className="h-2 w-2 rounded-full bg-slate-200" />Remaining</span><span className="font-semibold">{topics.length - completed} topics</span></div></section>
            <section className={`${panel} min-w-0 p-6`}><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2"><h2 className="text-base font-semibold">Lagging topics</h2><span className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">{overdue.length}</span></div><button onClick={() => showOverdue()} className="flex min-h-11 items-center gap-1 text-xs font-medium text-indigo-700">View all <Icon name="arrow" className="h-3.5 w-3.5" /></button></div>{overdue.length ? overdue.slice(0, 3).map(t => <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50/40 p-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600"><Icon name="clock" className="h-4 w-4" /></span><div><p className="font-medium">{t.title}</p><p className="mt-1 text-xs text-slate-500">Planned for Week {t.planned}<span className="mx-2">·</span>{currentWeek - t.planned} week behind</p></div></div><button className="min-h-11 text-xs font-medium text-indigo-700" onClick={() => setModal({ type: 'reschedule', topic: t })}>Reschedule <span className="ml-1">→</span></button></div>) : <p className="py-4 text-emerald-700">All caught up. No overdue topics!</p>}<p className="mt-4 text-xs text-slate-500">A quick catch-up now makes a big difference later.</p></section>
            <section className={`${panel} p-6`}><div className="mb-4 flex items-center justify-between"><h2 className="text-base font-semibold">This week’s snapshot</h2><span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">Week {currentWeek}</span></div>{[['Planned topics', weekStats(currentWeek).planned], ['Completed', weekStats(currentWeek).completed], ['Rescheduled', weekStats(currentWeek).rescheduled]].map(([label, count]) => <div key={label} className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"><span className="text-slate-600">{label}</span><span className="font-semibold">{count}</span></div>)}<button onClick={() => { setOpenWeek(currentWeek); navigate('Weekly Plan'); }} className="mt-4 flex min-h-11 items-center gap-2 text-sm font-medium text-indigo-700">View weekly plan <Icon name="arrow" className="h-4 w-4" /></button></section>
          </div>
        </>}
        {view === 'Weekly Plan' && <div className="space-y-3">{weeks.map(w => <section key={w} className={panel}><button onClick={() => setOpenWeek(openWeek === w ? 0 : w)} aria-expanded={openWeek === w} className="flex min-h-16 w-full items-center gap-3 px-5 text-left"><Icon name={openWeek === w ? 'down' : 'chevron'} className="h-4 w-4" /><span className="font-semibold">Week {w}</span>{w === currentWeek && <span className="rounded bg-indigo-50 px-2 py-1 text-xs text-indigo-700">Current week</span>}<span className="ml-auto text-slate-500">{topics.filter(t => t.planned === w).length} topics</span></button>{openWeek === w && <div className="border-t border-slate-100 px-5 pb-4">{topics.filter(t => t.planned === w).map(t => <div key={t.id} className="flex flex-wrap items-center gap-3 border-b border-slate-100 py-3"><span className="min-w-0 flex-1">{t.title}</span><Badge status={effective(t)} /><button className={button + ' px-2'} aria-label={`Edit ${t.title}`} onClick={() => setModal({ type: 'topic', topic: t, week: w })}><Icon name="edit" className="h-4 w-4" /></button><button className={button + ' px-2 text-slate-500'} aria-label={`Delete ${t.title}`} onClick={() => setModal({ type: 'delete', topic: t })}><Icon name="trash" className="h-4 w-4" /></button></div>)}{!topics.some(t => t.planned === w) && <p className="py-5 text-slate-500">A fresh week. Add your first topic to get started.</p>}<button className={`${secondary} mt-4`} onClick={() => setModal({ type: 'topic', week: w })}><Icon name="plus" className="h-4 w-4" />Add topic</button></div>}</section>)}</div>}
        {view === 'Update Progress' && <section className={panel}><div className="flex flex-wrap gap-3 border-b border-slate-200 p-5"><div className="relative min-w-48 flex-1"><span className="absolute left-3 top-3 text-slate-500"><Icon name="search" className="h-4 w-4" /></span><input className={input + ' pl-10'} placeholder="Search topics..." aria-label="Search topics" value={search} onChange={e => setSearch(e.target.value)} /></div><select aria-label="Filter by status" className={input + ' w-auto'} value={status} onChange={e => setStatus(e.target.value)}>{['All statuses', 'Completed', 'Overdue', 'Rescheduled', 'Upcoming'].map(s => <option key={s}>{s}</option>)}</select><select aria-label="Filter by planned week" className={input + ' w-auto'} value={weekFilter} onChange={e => setWeekFilter(e.target.value)}><option>All weeks</option>{weeks.map(w => <option key={w} value={w}>Week {w}</option>)}</select></div><div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Topic', 'Unit', 'Planned week', 'Current week', 'Status', 'Actions'].map(h => <th key={h} className="px-5 py-4 font-medium">{h}</th>)}</tr></thead><tbody>{filtered.map(t => <tr key={t.id} className="border-t border-slate-100"><td className="max-w-80 whitespace-normal px-5 py-4 font-medium">{t.title}</td><td className="px-5 py-4 text-slate-600">{t.unit}</td><td className="px-5 py-4">Week {t.planned}</td><td className="px-5 py-4">Week {t.week}</td><td className="px-5 py-4"><Badge status={effective(t)} /></td><td className="px-5 py-3">{t.status === 'Completed' ? <span className="flex items-center gap-2 text-emerald-700"><Icon name="check" className="h-4 w-4" />Completed</span> : <div className="flex gap-2"><button className={secondary} onClick={() => finish(t.id)}>Mark completed</button><button className={button + ' text-indigo-700'} onClick={() => setModal({ type: 'reschedule', topic: t })}>Reschedule</button></div>}</td></tr>)}</tbody></table></div>{!filtered.length && <div className="p-12 text-center"><Icon name="search" className="mx-auto mb-3 text-slate-500" /><h3 className="font-semibold">No matching topics</h3><p className="mt-2 text-slate-500">Try another search or adjust your filters.</p><button className={button + ' mt-3 text-indigo-700'} onClick={() => { setSearch(''); setStatus('All statuses'); setWeekFilter('All weeks'); }}>Clear filters</button></div>}<p className="border-t border-slate-100 p-5 text-xs text-slate-500">Showing {filtered.length} of {topics.length} topics · {isDemo ? 'Demo changes are saved in this browser' : 'Changes are saved to the course database'}</p></section>}
        {view === 'Plan vs Actual' && <section className={panel}><div className="flex flex-wrap items-center justify-between gap-3 p-5"><h2 className="font-semibold">Semester progress breakdown</h2><button className={secondary} onClick={exportCsv}><Icon name="download" className="h-4 w-4" />Export CSV</button></div><div className="overflow-x-auto"><table className="w-full whitespace-nowrap text-left"><thead className="bg-slate-50 text-xs text-slate-500"><tr>{['Week', 'Planned', 'Completed', 'Rescheduled', 'Overdue', 'Progress', 'Status'].map(h => <th className="px-5 py-4 font-medium" key={h}>{h}</th>)}</tr></thead><tbody>{weeks.map(w => { const s = weekStats(w); const behind = s.overdue > 0; const progress = s.planned ? Math.round(s.completed / s.planned * 100) : 0; return <tr key={w} className={`border-t border-slate-100 ${behind ? 'bg-red-50/50' : w > currentWeek ? 'bg-slate-50/60 text-slate-500' : ''}`}><td className="px-5 py-4 font-medium">{behind ? <button className="min-h-11 text-red-700 underline decoration-red-200 underline-offset-4" onClick={() => showOverdue(String(w))}>Week {w} →</button> : `Week ${w}`}</td><td className="px-5 py-4">{s.planned}</td><td className="px-5 py-4">{s.completed}</td><td className="px-5 py-4">{s.rescheduled}</td><td className="px-5 py-4">{s.overdue}</td><td className="min-w-40 px-5 py-4"><div className="flex items-center gap-3"><div className="h-1.5 w-24 rounded-full bg-slate-100"><div className={`h-full rounded-full ${behind ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${progress}%` }} /></div><span className="text-xs">{progress}%</span></div></td><td className="px-5 py-4"><Badge status={behind ? 'BEHIND' : w > currentWeek ? 'Upcoming' : s.rescheduled ? 'Rescheduled' : s.completed === s.planned ? 'On track' : 'In progress'} /></td></tr>; })}</tbody></table></div><div className="flex flex-wrap gap-5 border-t border-slate-100 p-5">{['On track', 'Rescheduled', 'BEHIND', 'Upcoming'].map(s => <Badge key={s} status={s} />)}</div></section>}
        {view === 'Course Setup' && <div className="max-w-3xl"><form className={`${panel} space-y-6 p-7`} onSubmit={async e => { e.preventDefault(); if (await save({ action: 'course', ...draft }, 'Course saved.')) navigate('Weekly Plan'); }}><div><h2 className="text-lg font-semibold">Course details</h2><p className="mt-1 text-slate-500">Give your semester a clear starting point.</p></div><label className="block font-medium">Course name<input required className={input + ' mt-2'} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label><label className="block font-medium">Course code<input required className={input + ' mt-2'} value={draft.code} onChange={e => setDraft({ ...draft, code: e.target.value })} /></label><div className="grid gap-5 md:grid-cols-2"><label className="block font-medium">Semester start date<input type="date" required className={input + ' mt-2'} value={draft.start} onChange={e => setDraft({ ...draft, start: e.target.value })} /></label><label className="block font-medium">Number of teaching weeks<input type="number" min="1" max="52" required className={input + ' mt-2'} value={draft.weeks} onChange={e => setDraft({ ...draft, weeks: Number(e.target.value) })} /></label></div><div><h3 className="mb-3 font-medium">Bring your topics with you</h3><div className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-7 text-center" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); importCsv(e.dataTransfer.files[0]); }}><Icon name="upload" className="mx-auto mb-3 text-indigo-600" /><button type="button" className={secondary} onClick={() => fileRef.current?.click()}>Import topics from CSV</button><p className="mt-3 text-slate-500">or drag and drop your CSV file here</p><p className="mt-2 text-xs text-slate-500">Columns: Topic, Unit, Planned week, Current week, Status</p></div></div><div className="flex items-center justify-between border-t border-slate-100 pt-5"><p className="text-xs text-slate-500">{isDemo ? 'Saved in this browser.' : 'Saved to the course database.'}</p><button className={primary} type="submit">Save course <Icon name="arrow" className="h-4 w-4" /></button></div></form></div>}
        {view === 'Settings' && <div className="max-w-3xl space-y-5"><section className={`${panel} p-6`}><h2 className="text-lg font-semibold">Your course data</h2><p className="mt-2 text-slate-500">{isDemo ? 'Demo data is saved in this browser. Export a CSV to keep a copy of your progress.' : 'Course data is stored in the SQLite database.'}</p>{[['Export data', 'Download all topics and their current progress as a CSV.', 'download', exportCsv, 'Export CSV'], ['Import data', 'Append topics from a CSV with Topic, Unit, Planned week, Current week, Status columns.', 'upload', () => fileRef.current?.click(), 'Import CSV']].map(([title, desc, icon, action, label]) => <div key={String(title)} className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6"><div className="max-w-md"><h3 className="font-medium">{String(title)}</h3><p className="mt-1 text-slate-500">{String(desc)}</p></div><button className={secondary} onClick={action as () => void}><Icon name={String(icon)} />{String(label)}</button></div>)}</section></div>}
        <footer className="mt-8 flex flex-wrap justify-between gap-2 text-xs text-slate-500"><span>Course Progress Tracker <span className="mx-2">·</span> A better plan for every week.</span><span>{course.weeks}-week semester <span className="mx-2">·</span> {course.code}</span></footer>
      </main>
    </div>
    <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" aria-label="Import topics CSV" onChange={e => { importCsv(e.target.files?.[0]); e.target.value = ''; }} />
    {toast && <div role="status" className="fixed bottom-6 right-6 z-[60] flex max-w-sm items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"><span className="text-indigo-600"><Icon name="check" /></span><p>{toast}</p><button className="min-h-11 px-2" aria-label="Dismiss notification" onClick={() => setToast('')}><Icon name="close" className="h-4 w-4" /></button></div>}
    {modal && <Modal title={modal.type === 'reschedule' ? 'Reschedule topic' : modal.type === 'topic' ? modal.topic ? 'Edit topic' : 'Add a topic' : 'Delete this topic?'} onClose={() => setModal(null)}>
      {modal.type === 'reschedule' && <form className="space-y-5" onSubmit={async e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (await save({
          action: 'reschedule', id: modal.topic?.id,
          week: Number(data.get('week')), reason: String(data.get('reason')),
        }, 'Topic rescheduled.')) setModal(null);
      }}><p className="text-slate-600">{modal.topic?.title}</p><label className="block font-medium">New week<select name="week" className={input + ' mt-2'} defaultValue={Math.min(course.weeks, Math.max(currentWeek + 1, modal.topic?.week || 1))}>{weeks.map(w => <option key={w} value={w}>Week {w}</option>)}</select></label><label className="block font-medium">Reason for rescheduling<textarea name="reason" required placeholder="What changed?" className={input + ' mt-2 min-h-24 py-3'} /></label><div className="flex justify-end gap-3"><button type="button" className={secondary} onClick={() => setModal(null)}>Cancel</button><button className={primary}>Reschedule topic</button></div></form>}
      {modal.type === 'topic' && <form className="space-y-5" onSubmit={async e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        if (await save({
          action: modal.topic ? 'edit' : 'add', id: modal.topic?.id,
          title: String(data.get('title')), week: Number(data.get('week')),
        }, 'Topic saved to your weekly plan.')) setModal(null);
      }}><label className="block font-medium">Topic title<input name="title" required defaultValue={modal.topic?.title} placeholder="What will you cover?" className={input + ' mt-2'} /></label><label className="block font-medium">Week number<select name="week" defaultValue={modal.topic?.planned ?? modal.week} className={input + ' mt-2'}>{weeks.map(w => <option key={w} value={w}>Week {w}</option>)}</select></label><div className="flex justify-end gap-3"><button type="button" className={secondary} onClick={() => setModal(null)}>Cancel</button><button className={primary}>Save topic</button></div></form>}
      {modal.type === 'delete' && <>
        <p className="mb-6 text-slate-600">“{modal.topic?.title}” will be removed from your plan. This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button className={secondary} onClick={() => setModal(null)}>Cancel</button>
          <button className={button + ' bg-red-600 text-white hover:bg-red-700'} onClick={async () => {
            if (await save({ action: 'delete', id: modal.topic?.id }, 'Topic deleted.')) setModal(null);
          }}>Delete topic</button>
        </div>
      </>}
    </Modal>}
  </div>;
}
