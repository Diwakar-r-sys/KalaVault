interface TopNavProps {
  activeView: 'public' | 'admin';
  isAdmin: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onBackToSite: () => void;
}

export function TopNav({
  activeView,
  isAdmin,
  onNavigateSection,
  onOpenAdmin,
  onBackToSite,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#F8F7F4]/90 backdrop-blur-md border-b border-[#E5E3DC]">
      <div className="max-w-[1280px] mx-auto h-16 px-6 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onBackToSite}
          className="font-display text-xl font-bold tracking-tight text-[#111312] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          KalaVault
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525654]"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('hero')}
            className="hover:text-[#111312] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('showcase')}
            className="hover:text-[#111312] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('categories')}
            className="hover:text-[#111312] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('library')}
            className="hover:text-[#111312] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Library
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {isAdmin ? (
            <button
              type="button"
              onClick={activeView === 'admin' ? onBackToSite : onOpenAdmin}
              className="px-4 py-2 text-sm font-medium rounded-full bg-[#111312] text-white hover:bg-[#262928] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeView === 'admin' ? 'View Website' : 'Admin Panel'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateSection('library')}
              className="px-4 py-2 text-sm font-medium rounded-full bg-[#12B76A] text-white hover:bg-[#0E9C58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Skills
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
