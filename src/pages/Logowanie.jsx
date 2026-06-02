import { useState } from 'react';
import { zalogujEmailHaslo, zarejestrujEmailHaslo } from '../lib/supabase';

const komunikatyBledow = {
  'Invalid login credentials': 'Nieprawidłowy email albo hasło.',
  'Email not confirmed': 'Najpierw potwierdź adres email.',
  'User already registered': 'Konto z tym adresem email już istnieje.'
};

const przetlumaczBlad = (error) =>
  komunikatyBledow[error.message] ?? error.message ?? 'Nie udało się wykonać operacji.';

const Logowanie = () => {
  const [tryb, setTryb] = useState('logowanie');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [blad, setBlad] = useState(null);
  const [komunikat, setKomunikat] = useState(null);
  const [czyWysylanie, setCzyWysylanie] = useState(false);

  const czyRejestracja = tryb === 'rejestracja';

  const ustawTryb = (nowy) => {
    if (nowy === tryb) return;
    setTryb(nowy);
    setBlad(null);
    setKomunikat(null);
  };

  const obsluzSubmit = async (event) => {
    event.preventDefault();
    setCzyWysylanie(true);
    setBlad(null);
    setKomunikat(null);

    try {
      const dane = { email: email.trim(), password };
      const session = czyRejestracja
        ? await zarejestrujEmailHaslo(dane)
        : await zalogujEmailHaslo(dane);

      if (czyRejestracja && !session) {
        setKomunikat('Konto utworzone. Sprawdź skrzynkę email i potwierdź rejestrację.');
        setEmail('');
        setPassword('');
      }
    } catch (error) {
      setBlad(przetlumaczBlad(error));
    } finally {
      setCzyWysylanie(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_8px_24px_-10px_rgba(15,23,42,0.12)] md:grid-cols-[1.05fr_1fr]">
        <aside className="relative flex flex-col gap-6 overflow-hidden bg-gray-950 p-6 text-white sm:p-8 md:justify-between md:gap-0 md:p-10">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute -left-20 -top-16 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl" />
            <div className="absolute -bottom-16 right-0 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
          </div>

          <header className="relative inline-flex items-center gap-3">
            <img alt="" className="h-10 w-10 rounded-xl bg-white object-contain md:h-11 md:w-11" src="/logo.svg" />
            <span className="text-xl font-bold md:text-2xl">Flashly</span>
          </header>

          <div className="relative space-y-3 md:space-y-6">
            <h1 className="text-3xl font-bold leading-[1.1] tracking-tight md:text-[2.6rem] md:leading-[1.05]">
              Słówka, których
              <br />
              <span className="text-blue-300">nie zapomnisz.</span>
            </h1>
            <p className="hidden max-w-sm text-sm leading-7 text-gray-300 md:block">
              Inteligentne powtórki w rytmie SM-2. Twoja kolekcja zawsze pod ręką —
              gdziekolwiek się zalogujesz.
            </p>
          </div>

          <div aria-hidden className="relative hidden md:block" />
        </aside>

        <div className="p-6 sm:p-8 md:p-10">
          <div
            className="relative mb-7 grid grid-cols-2 rounded-lg bg-gray-100 p-1 text-sm font-semibold md:mb-8"
            role="tablist"
          >
            <span
              aria-hidden
              className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-md bg-white shadow-sm transition-transform duration-200 ease-out ${
                czyRejestracja ? 'translate-x-[calc(100%+8px)]' : 'translate-x-1'
              }`}
            />
            <button
              aria-selected={!czyRejestracja}
              className={`relative z-10 rounded-md py-2 transition-colors ${
                czyRejestracja ? 'text-gray-500 hover:text-gray-700' : 'text-gray-900'
              }`}
              onClick={() => ustawTryb('logowanie')}
              role="tab"
              type="button"
            >
              Zaloguj się
            </button>
            <button
              aria-selected={czyRejestracja}
              className={`relative z-10 rounded-md py-2 transition-colors ${
                czyRejestracja ? 'text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => ustawTryb('rejestracja')}
              role="tab"
              type="button"
            >
              Utwórz konto
            </button>
          </div>

          <header className="mb-6 md:mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
              {czyRejestracja ? 'Witaj w Flashly' : 'Witaj z powrotem'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              {czyRejestracja
                ? 'Załóż konto i zacznij budować swoje kolekcje fiszek.'
                : 'Zaloguj się, żeby wrócić do swoich kolekcji.'}
            </p>
          </header>

          <form className="space-y-5" onSubmit={obsluzSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">
                Email
              </span>
              <input
                autoComplete="email"
                className="input-base"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ty@example.com"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-gray-500">
                Hasło
              </span>
              <input
                autoComplete={czyRejestracja ? 'new-password' : 'current-password'}
                className="input-base"
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={czyRejestracja ? 'Min. 6 znaków' : '••••••••'}
                required
                type="password"
                value={password}
              />
            </label>

            {blad ? (
              <div
                className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {blad}
              </div>
            ) : null}

            {komunikat ? (
              <div
                className="rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700"
                role="status"
              >
                {komunikat}
              </div>
            ) : null}

            <button className="btn-primary w-full text-base" disabled={czyWysylanie} type="submit">
              {czyWysylanie ? 'Przetwarzam...' : czyRejestracja ? 'Utwórz konto' : 'Zaloguj się'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            {czyRejestracja ? 'Masz już konto?' : 'Nie masz konta?'}{' '}
            <button
              className="font-semibold text-blue-600 transition-colors hover:text-blue-700"
              onClick={() => ustawTryb(czyRejestracja ? 'logowanie' : 'rejestracja')}
              type="button"
            >
              {czyRejestracja ? 'Zaloguj się' : 'Utwórz konto'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
};

export default Logowanie;
