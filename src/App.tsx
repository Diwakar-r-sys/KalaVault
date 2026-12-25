import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Search } from 'lucide-react';
import { auth, testConnection } from './lib/firebase';
import { fetchSkills } from './lib/firestoreApi';
import { ADMIN_EMAIL, SkillRecord } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopNav } from './components/TopNav';
import { HeroWireSection } from './components/HeroWireSection';
import { ShowcaseCarousel } from './components/ShowcaseCarousel';
import { SkillCard } from './components/SkillCard';
import { AdminPanel } from './components/AdminPanel';

function isAdminRoute(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || hash === '#admin';
}

function KalaVaultApp() {
  const [adminRouteRequested, setAdminRouteRequested] = useState<boolean>(() => isAdminRoute());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [skills, setSkills] = useState<SkillRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);

  const isAdmin =
    Boolean(user) &&
    user!.emailVerified &&
    user!.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const syncRoute = () => setAdminRouteRequested(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const items = await fetchSkills();
      setSkills(items);
    } catch (err) {
      console.error('Failed to load skills:', err);
      setLoadError('Could not load skills from database. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSkills();
  }, [loadSkills]);

  const navigateHome = useCallback(() => {
    setAdminRouteRequested(false);
    setActivePlayingId(null);
    if (window.location.pathname === '/admin' || window.location.hash === '#admin') {
      window.history.replaceState(null, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateAdmin = useCallback(() => {
    if (!isAdmin) return;
    setActivePlayingId(null);
    setAdminRouteRequested(true);
    window.history.pushState(null, '', '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isAdmin]);

  // If a signed-in non-admin tries to access /admin, redirect them silently back to the public site
  useEffect(() => {
    if (authReady && adminRouteRequested && user && !isAdmin) {
      navigateHome();
    }
  }, [authReady, adminRouteRequested, user, isAdmin, navigateHome]);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return skills;
    return skills.filter((s) => s.name.toLowerCase().includes(q));
  }, [skills, searchQuery]);

  const handleNavigateSection = (sectionId: string) => {
    if (adminRouteRequested) {
      navigateHome();
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const showAdminView = adminRouteRequested && (!user || isAdmin);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#111312]">
      <TopNav
        activeView={showAdminView ? 'admin' : 'public'}
        isAdmin={isAdmin}
        onNavigateSection={handleNavigateSection}
        onOpenAdmin={navigateAdmin}
        onBackToSite={navigateHome}
      />

      <main className="flex-1">
        {showAdminView ? (
          <AdminPanel
            user={user}
            authReady={authReady}
            skills={skills}
            onDataChanged={loadSkills}
            onUnauthorizedRedirect={navigateHome}
          />
        ) : (
          <>
            <HeroWireSection
              totalSkills={skills.length}
              onExplore={() => handleNavigateSection('library')}
            />

            {skills.length > 0 && (
              <ShowcaseCarousel
                skills={skills}
                activePlayingId={activePlayingId}
                onPlay={setActivePlayingId}
                onStop={() => setActivePlayingId(null)}
              />
            )}

            <section id="library" className="max-w-[1280px] mx-auto px-6 py-16 md:py-22">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-8 border-b border-[#E5E3DC]">
                <div>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-[#111312]">
                    Skills Library
                  </h2>
                  <p className="mt-1.5 text-sm text-[#525654]">
                    Hover or tap any skill card to watch the preview and download the ZIP file.
                  </p>
                </div>

                <div className="relative w-full sm:w-[260px]">
                  <Search className="w-4 h-4 text-[#6E7370] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search skills..."
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-full bg-white border border-[#E5E3DC] text-sm text-[#111312] placeholder:text-[#8A8F8C] focus:border-[#12B76A]"
                  />
                </div>
              </div>

              {loading ? (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-[#F1F0EC] aspect-video animate-pulse"
                    />
                  ))}
                </div>
              ) : loadError ? (
                <div className="mt-8 bg-white border border-red-200 rounded-2xl py-12 px-6 text-center">
                  <h3 className="font-display text-lg font-bold text-[#111312]">
                    {loadError}
                  </h3>
                  <button
                    type="button"
                    onClick={() => void loadSkills()}
                    className="mt-4 px-5 py-2.5 rounded-full bg-[#111312] text-white text-sm font-medium hover:bg-[#262928] transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredSkills.length === 0 ? (
                <div className="mt-8 bg-white border border-[#E5E3DC] rounded-2xl py-16 px-6 text-center">
                  <h3 className="font-display text-xl font-bold text-[#111312]">
                    {skills.length === 0 ? 'Skills coming soon' : 'No matching skills'}
                  </h3>
                  <p className="mt-2 text-sm text-[#525654]">
                    {skills.length === 0
                      ? 'New skill previews and downloads will appear here once published.'
                      : 'Try searching with a different keyword.'}
                  </p>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="mt-5 px-5 py-2.5 rounded-full border border-[#111312] text-sm font-medium text-[#111312] hover:bg-[#111312] hover:text-white transition-colors cursor-pointer"
                    >
                      Clear Search
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredSkills.map((skill) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      isPlaying={activePlayingId === skill.id}
                      onPlay={setActivePlayingId}
                      onStop={() => setActivePlayingId(null)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Clean minimal footer — no Admin link exposed to public users */}
      <footer className="border-t border-[#E5E3DC] bg-[#F8F7F4]">
        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E7370]">
          <div className="font-display text-sm font-bold text-[#111312]">KalaVault</div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigateSection('showcase')}
              className="hover:text-[#111312] transition-colors cursor-pointer"
            >
              Showcase
            </button>
            <button
              type="button"
              onClick={() => handleNavigateSection('library')}
              className="hover:text-[#111312] transition-colors cursor-pointer"
            >
              Library
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={navigateAdmin}
                className="hover:text-[#111312] transition-colors cursor-pointer"
              >
                Admin Panel
              </button>
            )}
          </div>
          <div>© {new Date().getFullYear()} KalaVault</div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <KalaVaultApp />
    </ErrorBoundary>
  );
}
