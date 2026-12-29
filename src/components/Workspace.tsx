import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Home as HomeIcon,
  CalendarDays,
  Settings as SettingsIcon,
  LogOut,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { Medication } from '../features/Medication';
import { RecordNav } from './RecordNav';
import { RecordMoment } from '../features/RecordMoment';
import { Talk } from '../features/Talk';
import { Welcome } from '../features/Welcome';
import { Meds } from '../features/Meds';
import { History } from '../features/History';
import { Brand } from './Brand';
import { useNotebook } from '../hooks/useNotebook';
import { type Notebook as NotebookData, type Who, nameFor } from '../lib/model';
import { backup } from '../lib/export';
import { clearCache } from '../lib/repository';
import { supabase } from '../lib/supabase';
import { Appointments } from '../features/Appointments';
import { Home } from '../features/Home';
import { Sleep } from '../features/Sleep';
import { CheckIn } from '../features/CheckIn';
import { Visit } from '../features/Visit';
import { Settings } from '../features/Settings';
export type View =
  | 'record'
  | 'talk'
  | 'meds'
  | 'more'
  | 'laxative'
  | 'medication'
  | 'appointments'
  | 'home'
  | 'sleep'
  | 'check'
  | 'notebook'
  | 'visit'
  | 'settings';
const nav = [
  { id: 'home', label: 'Today', icon: HomeIcon },
  { id: 'record', label: 'Add', icon: Plus },
  { id: 'notebook', label: 'History', icon: BookOpen },
  { id: 'visit', label: 'Visit', icon: CalendarDays },
] as const;
export function Workspace({
  owner,
  email,
  exitDemo,
}: {
  owner: string | null;
  email?: string;
  exitDemo: () => void;
}) {
  const store = useNotebook(owner),
    n = store.notebook;
  const [view, setView] = useState<View>('home'),
    [who, setWho] = useState<Who>('pd');
  const [notice, setNotice] = useState(''),
    [undo, setUndo] = useState<NotebookData | null>(null);
  const main = useRef<HTMLElement>(null);
  const demo = !owner;
  function go(next: View) {
    setView(next);
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }
  async function save(next: NotebookData, message: string) {
    const before = n;
    const accepted = await store.commit(next);
    if (accepted) {
      setUndo(before || null);
      setNotice(demo ? message : `${message}. Check the save status above.`);
    }
    return accepted;
  }
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => {
      setNotice('');
      setUndo(null);
    }, 12000);
    return () => clearTimeout(t);
  }, [notice]);
  async function logout() {
    if (demo) {
      exitDemo();
      return;
    }
    if (
      store.pending &&
      !window.confirm(
        'Some notes have not synced. Signing out removes the local notebook copy. Cancel and download a backup first if you need these notes. Sign out anyway?',
      )
    )
      return;
    const { error } = await supabase!.auth.signOut({ scope: 'local' });
    if (error) {
      setNotice(error.message);
      return;
    }
    try {
      clearCache(owner!);
    } catch {
      /* The UI is still unmounted by auth state. */
    }
  }
  const status = demo
    ? 'Demo mode'
    : store.busy
      ? 'Saving…'
      : store.pending
        ? store.cached
          ? 'On this device · cloud sync pending'
          : 'Not saved · keep this page open'
        : n
          ? 'Saved to your account'
          : 'Connecting to your notebook…';
  const locked = store.busy || store.conflict;
  return (
    <div
      className={`app-shell ${n?.highContrast ? 'contrast' : ''} ${n?.reduceMotion ? 'calm' : ''} ${(n?.textScale ?? (n?.larger ? 125 : 100)) >= 150 ? 'text-enlarged' : ''}`}
      style={{ fontSize: `${(20 * (n?.textScale ?? (n?.larger ? 125 : 100))) / 100}px` }}
    >
      <a href="#main" className="skip-link">
        Skip to notebook
      </a>
      <aside className="sidebar">
        <button className="brand" onClick={() => go('home')}>
          <Brand />
        </button>

        <nav aria-label="Main navigation">
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            className={`nav-settings ${view === 'settings' ? 'active' : ''}`}
            aria-current={view === 'settings' ? 'page' : undefined}
            onClick={() => go('settings')}
          >
            <SettingsIcon size={20} />
            Settings
          </button>
          <div className="account">
            <span className="account-avatar">{demo ? 'W' : email?.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{demo ? 'Demo household' : 'Your account'}</strong>
              <small>{demo ? 'Walt & June' : email}</small>
            </div>
          </div>
          {!(demo && import.meta.env.VITE_DEMO_ONLY) && (
          <button
            className="text-button logout"
            disabled={store.busy}
            onClick={() => void logout()}
          >
            <LogOut size={17} />
            {demo ? 'Back to sign in' : 'Sign out'}
          </button>
          )}
        </div>
      </aside>
      <div className="app-content">
        <header className="topbar">
          {n && (
            <div className="who" role="group" aria-label="Who is adding">
              {(['pd', 'cp'] as const).map((w) => (
                <button key={w} aria-pressed={who === w} onClick={() => { setWho(w); setUndo(null); }}>
                  {nameFor(n, w)}
                </button>
              ))}
            </div>
          )}
          {!demo && <span className="save-status" role="status">{status}</span>}
          <button className="icon-button gear" aria-label="Settings and more" onClick={() => go('more')}>
            <SettingsIcon size={24} />
          </button>
          {!demo && (
            <button className="icon-button" aria-label="Sign out" disabled={store.busy} onClick={() => void logout()}>
              <LogOut size={20} />
            </button>
          )}
        </header>
        <main id="main" tabIndex={-1} ref={main}>
          {demo && (
            <div className="demo-banner">
              <span>
                Demo with made-up notes. Please don’t enter real health details.
              </span>
              {!import.meta.env.VITE_DEMO_ONLY && <button onClick={exitDemo}>Sign in →</button>}
            </div>
          )}
          {!demo && (store.error || store.pending || !store.online) && (
            <section className="notice sync-notice" aria-label="Notebook save status">
              <strong>
                {store.conflict
                  ? 'Another copy changed'
                  : !store.online
                    ? 'You’re offline'
                    : store.pending
                      ? 'Notes waiting to sync'
                      : 'Could not connect'}
              </strong>
              <p>{store.error || 'Reconnect to sync your notes.'}</p>
              {store.pending && (
                <p>
                  {store.cached
                    ? 'Your changes are stored on this device.'
                    : 'Your changes are only in this open page. Download a backup before leaving.'}
                </p>
              )}
              <div className="button-row">
                {!store.conflict && (
                  <button
                    className="button secondary"
                    disabled={store.busy || !store.online}
                    onClick={() => void store.sync()}
                  >
                    <RefreshCw size={16} />
                    Retry sync
                  </button>
                )}
                {n && (
                  <button className="button secondary" onClick={() => backup(n)}>
                    Download current notes
                  </button>
                )}
                {store.conflict && (
                  <button
                    className="button secondary"
                    onClick={() => {
                      if (
                        confirm(
                          'Load the cloud copy and discard pending edits on this device? Download your pending notes first.',
                        )
                      )
                        void store.reload();
                    }}
                  >
                    Load cloud copy
                  </button>
                )}
              </div>
            </section>
          )}
          {store.loading ? (
            <div className="empty" role="status">
              Opening your notebook…
            </div>
          ) : !n ? (
            <div className="card">
              <h1>Your notebook couldn’t open</h1>
              <p>Check your connection and make sure the database migration has been applied.</p>
              <button className="button primary" onClick={() => void store.reload()}>
                Try again
              </button>
            </div>
          ) : !demo && !n.names.pd.trim() ? (
            <Welcome
              notebook={n}
              save={save}
              busy={locked}
              onDone={(role, addMeds) => {
                setWho(role);
                go(addMeds ? 'meds' : 'home');
              }}
            />
          ) : (
            <>
              {['check', 'laxative'].includes(view) && (
                <RecordNav view={view} go={go} />
              )}
              {view === 'record' && (
                <RecordMoment key={who} notebook={n} who={who} save={save} busy={locked} go={go} />
              )}
              {view === 'talk' && <Talk key={who} notebook={n} who={who} save={save} busy={locked} />}
              {(view === 'medication' || view === 'laxative') && (
                <Medication
                  key={who + view}
                  initialLaxative={view === 'laxative'}
                  notebook={n}
                  who={who}
                  save={save}
                  busy={locked}
                />
              )}
              {view === 'home' && <Home notebook={n} who={who} go={go} save={save} busy={locked} />}
              {view === 'appointments' && <Appointments notebook={n} save={save} busy={locked} />}
              {view === 'sleep' && <Sleep notebook={n} who={who} save={save} busy={locked} />}
              {view === 'check' && (
                <CheckIn key={who} notebook={n} who={who} save={save} busy={locked} go={go} />
              )}
              {view === 'notebook' && <History notebook={n} save={save} busy={locked} />}
              {view === 'meds' && <Meds notebook={n} who={who} save={save} busy={locked} go={go} />}
              {view === 'more' && (
                <>
                  <header className="page-heading"><h1>Settings and more</h1></header>
                  {([['meds', 'Medicine schedule'], ['appointments', 'Appointments'], ['sleep', 'Sleep journal'], ['talk', 'Say it in your own words'], ['settings', 'Names, backup and privacy']] as const).map(([id, label]) => (
                    <button key={id} className="row-link" onClick={() => go(id)}><strong>{label}</strong></button>
                  ))}
                  <h2>What do you want to keep track of?</h2>
                  <p className="field-hint">Turn off anything you don’t need. You can change this any time.</p>
                  {([['meds', 'Medicine'], ['sleep', 'Sleep'], ['meals', 'Meals'], ['bowel', 'Bowel movements']] as const).map(([key, label]) => (
                    <label className="pick wide" key={key}>
                      <input type="checkbox" checked={n.tracking[key] !== false} onChange={(e) => void save({ ...n, tracking: { ...n.tracking, [key]: e.target.checked } }, `${label} ${e.target.checked ? 'shown' : 'hidden'}`)} />
                      <span>{label}</span>
                    </label>
                  ))}
                  <h2>Accessibility</h2>
                  <label className="field">
                    Text size
                    <select value={n.textScale ?? (n.larger ? 125 : 100)} onChange={(e) => void save({ ...n, textScale: Number(e.target.value) as 100 | 125 | 150 | 200 }, 'Text size changed')}>
                      <option value={100}>Standard</option>
                      <option value={125}>Large</option>
                      <option value={150}>Larger</option>
                      <option value={200}>Largest</option>
                    </select>
                  </label>
                  {([['highContrast', 'High contrast'], ['reduceMotion', 'Reduced motion'], ['readAloud', 'Read Talk replies aloud']] as const).map(([key, label]) => (
                    <label className="pick wide" key={key}>
                      <input type="checkbox" checked={Boolean(n[key])} onChange={(e) => void save({ ...n, [key]: e.target.checked }, `${label} ${e.target.checked ? 'on' : 'off'}`)} />
                      <span>{label}</span>
                    </label>
                  ))}
                </>
              )}
              {view === 'visit' && <Visit notebook={n} save={save} busy={locked} />}
              {view === 'settings' && (
                <Settings
                  notebook={n}
                  save={save}
                  busy={locked}
                  demo={demo}
                  offline={store.offline}
                  toggleOffline={store.toggleOffline}
                />
              )}
            </>
          )}
          <footer className="page-footer">
            tendline.
            {!demo && (
              <button
                className="text-button"
                disabled={store.busy || store.pending}
                onClick={() => void store.reload()}
              >
                Refresh from cloud
              </button>
            )}
          </footer>
        </main>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.map(({ id, label, icon: Icon }) => (
          <button key={id} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}>
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {notice && (
        <div className="toast" role="status">
          <span>{notice === 'Moment saved' ? 'Saved' : notice}</span>
          {undo && (
            <button
              disabled={locked}
              onClick={async () => {
                if (await store.commit(undo)) {
                  setUndo(null);
                  setNotice('Change undone.');
                }
              }}
            >
              Undo
            </button>
          )}
          <button aria-label="Dismiss notification" onClick={() => setNotice('')}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
