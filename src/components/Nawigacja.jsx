import { BookOpen, ChartNoAxesColumn, LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useFlashly } from '../context/FlashlyContext';

const klasyLinkuDesktop = ({ isActive }) =>
  [
    'inline-flex items-center gap-2 border-b-2 pb-1 text-sm transition-colors',
    isActive
      ? 'border-blue-600 font-semibold text-gray-900'
      : 'border-transparent text-gray-400 hover:text-gray-700'
  ].join(' ');

const klasyLinkuMobile = ({ isActive }) =>
  [
    'flex flex-1 items-center justify-center gap-2 border-b-2 py-3 text-sm transition-colors',
    isActive
      ? 'border-blue-600 font-semibold text-gray-900'
      : 'border-transparent text-gray-400'
  ].join(' ');

const Nawigacja = () => {
  const { wyloguj } = useFlashly();

  return (
    <header className="border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 py-3 md:py-4">
          <div className="flex items-center gap-8 md:gap-10">
            <Link className="inline-flex items-center gap-2" to="/">
              <img alt="" className="h-9 w-9 rounded-lg object-contain" src="/logo.svg" />
              <span className="text-xl font-bold text-gray-900">Flashly</span>
            </Link>

            <nav className="hidden items-center gap-6 md:flex">
              <NavLink className={klasyLinkuDesktop} to="/" end>
                <BookOpen className="h-4 w-4" />
                Kolekcje
              </NavLink>
              <NavLink className={klasyLinkuDesktop} to="/statystyki">
                <ChartNoAxesColumn className="h-4 w-4" />
                Statystyki
              </NavLink>
            </nav>
          </div>

          <button
            aria-label="Wyloguj"
            className="btn-ghost"
            onClick={wyloguj}
            type="button"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Wyloguj</span>
          </button>
        </div>

        <nav className="flex items-center border-t border-gray-100 md:hidden">
          <NavLink className={klasyLinkuMobile} to="/" end>
            <BookOpen className="h-4 w-4" />
            Kolekcje
          </NavLink>
          <NavLink className={klasyLinkuMobile} to="/statystyki">
            <ChartNoAxesColumn className="h-4 w-4" />
            Statystyki
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Nawigacja;
