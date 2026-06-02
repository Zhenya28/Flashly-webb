import { createContext, useContext, useEffect, useState } from 'react';
import {
  czySupabaseSkonfigurowany,
  obserwujZmianyAuth,
  pobierzSesje,
  wylogujZSupabase
} from '../lib/supabase';
import Logowanie from '../pages/Logowanie';
import {
  dodajKolekcjeWSupabase,
  dodajSlowkoWSupabase,
  pobierzDaneZSupabase,
  usunKolekcjeZSupabase,
  usunSlowkoZSupabase,
  zapiszPostepWSupabase,
  zapiszSesjeWSupabase
} from '../services/repozytorium';
import { DZISIAJ, pustyPostep } from '../utils/domena';
import { obliczNastepnaPowtorka } from '../utils/sm2';

const FlashlyContext = createContext(null);

const pustyStan = {
  kolekcje: [],
  slowka: [],
  postep: [],
  sesje: []
};

export const FlashlyProvider = ({ children }) => {
  const [stan, setStan] = useState(pustyStan);
  const [czyAuthLadowanie, setCzyAuthLadowanie] = useState(true);
  const [czyLadowanie, setCzyLadowanie] = useState(false);
  const [blad, setBlad] = useState(null);
  const [sesja, setSesja] = useState(null);
  const [userId, setUserId] = useState(null);

  const { kolekcje, slowka, postep, sesje } = stan;

  useEffect(() => {
    let czyAktywne = true;

    const ustawSesje = (nowaSesja) => {
      if (nowaSesja?.user) {
        setSesja(nowaSesja);
        setUserId(nowaSesja.user.id);
        return;
      }

      setSesja(null);
      setUserId(null);
      setStan(pustyStan);
    };

    const inicjalizujAuth = async () => {
      if (!czySupabaseSkonfigurowany) {
        if (czyAktywne) {
          setBlad('Brak konfiguracji Supabase. Uzupełnij plik .env.');
          setCzyAuthLadowanie(false);
        }
        return;
      }

      try {
        const aktualnaSesja = await pobierzSesje();
        if (!czyAktywne) return;
        ustawSesje(aktualnaSesja);
        setBlad(null);
      } catch (error) {
        if (czyAktywne) {
          setBlad(error.message ?? 'Nie udało się sprawdzić sesji użytkownika.');
        }
      } finally {
        if (czyAktywne) {
          setCzyAuthLadowanie(false);
        }
      }
    };

    const przestanObserwowac = obserwujZmianyAuth((nowaSesja) => {
      if (czyAktywne) {
        ustawSesje(nowaSesja);
      }
    });

    inicjalizujAuth();

    return () => {
      czyAktywne = false;
      przestanObserwowac();
    };
  }, []);

  useEffect(() => {
    let czyAktywne = true;

    const pobierzDane = async () => {
      if (!czySupabaseSkonfigurowany || czyAuthLadowanie) return;

      if (!sesja) {
        setStan(pustyStan);
        setCzyLadowanie(false);
        return;
      }

      setCzyLadowanie(true);

      try {
        const dane = await pobierzDaneZSupabase();
        if (czyAktywne) {
          setStan(dane);
          setBlad(null);
        }
      } catch (error) {
        if (czyAktywne) {
          setBlad(error.message ?? 'Nie udało się pobrać danych z Supabase.');
        }
      } finally {
        if (czyAktywne) {
          setCzyLadowanie(false);
        }
      }
    };

    pobierzDane();

    return () => {
      czyAktywne = false;
    };
  }, [czyAuthLadowanie, sesja]);

  const pokazBlad = (error, komunikat) => {
    setBlad(`${komunikat} ${error.message ?? ''}`.trim());
  };

  const wymagajUserId = () => {
    if (!userId) {
      setBlad('Zaloguj się ponownie, żeby zapisać dane.');
      return null;
    }

    return userId;
  };

  const dodajKolekcje = ({ nazwa, jezyk, emoji }) => {
    const aktywnyUserId = wymagajUserId();
    if (!aktywnyUserId) return null;

    const nowaKolekcja = {
      id: crypto.randomUUID(),
      nazwa: nazwa.trim(),
      jezyk,
      emoji,
      dataUtworzenia: new Date().toISOString()
    };

    setStan((poprzedni) => ({
      ...poprzedni,
      kolekcje: [nowaKolekcja, ...poprzedni.kolekcje]
    }));

    dodajKolekcjeWSupabase(nowaKolekcja, aktywnyUserId).catch((error) => {
      setStan((poprzedni) => ({
        ...poprzedni,
        kolekcje: poprzedni.kolekcje.filter((kolekcja) => kolekcja.id !== nowaKolekcja.id)
      }));
      pokazBlad(error, 'Nie udało się zapisać kolekcji w Supabase.');
    });

    return nowaKolekcja;
  };

  const usunKolekcje = (kolekcjaId) => {
    const powiazaneSlowka = slowka
      .filter((slowko) => slowko.kolekcjaId === kolekcjaId)
      .map((slowko) => slowko.id);

    const poprzedniStan = stan;

    setStan((poprzedni) => ({
      kolekcje: poprzedni.kolekcje.filter((kolekcja) => kolekcja.id !== kolekcjaId),
      slowka: poprzedni.slowka.filter((slowko) => slowko.kolekcjaId !== kolekcjaId),
      postep: poprzedni.postep.filter((wpis) => !powiazaneSlowka.includes(wpis.slowkoId)),
      sesje: poprzedni.sesje.filter((sesja) => sesja.kolekcjaId !== kolekcjaId)
    }));

    usunKolekcjeZSupabase(kolekcjaId).catch((error) => {
      setStan(poprzedniStan);
      pokazBlad(error, 'Nie udało się usunąć kolekcji z Supabase.');
    });
  };

  const dodajSlowko = (kolekcjaId, { slowo, tlumaczenie }) => {
    const aktywnyUserId = wymagajUserId();
    if (!aktywnyUserId) return null;

    const noweSlowko = {
      id: crypto.randomUUID(),
      kolekcjaId,
      slowo: slowo.trim(),
      tlumaczenie: tlumaczenie.trim()
    };

    setStan((poprzedni) => ({
      ...poprzedni,
      slowka: [noweSlowko, ...poprzedni.slowka]
    }));

    dodajSlowkoWSupabase(noweSlowko, aktywnyUserId).catch((error) => {
      setStan((poprzedni) => ({
        ...poprzedni,
        slowka: poprzedni.slowka.filter((slowko) => slowko.id !== noweSlowko.id)
      }));
      pokazBlad(error, 'Nie udało się zapisać słówka w Supabase.');
    });

    return noweSlowko;
  };

  const usunSlowko = (slowkoId) => {
    const poprzedniStan = stan;

    setStan((poprzedni) => ({
      ...poprzedni,
      slowka: poprzedni.slowka.filter((slowko) => slowko.id !== slowkoId),
      postep: poprzedni.postep.filter((wpis) => wpis.slowkoId !== slowkoId)
    }));

    usunSlowkoZSupabase(slowkoId).catch((error) => {
      setStan(poprzedniStan);
      pokazBlad(error, 'Nie udało się usunąć słówka z Supabase.');
    });
  };

  const aktualizujPostep = (slowkoId, ocena) => {
    const aktywnyUserId = wymagajUserId();
    if (!aktywnyUserId) return null;

    const obecnyPostep =
      postep.find((wpis) => wpis.slowkoId === slowkoId) ?? pustyPostep(slowkoId);
    const nowyPostep = {
      slowkoId,
      ...obliczNastepnaPowtorka(obecnyPostep, ocena)
    };

    setStan((poprzedni) => {
      const indeks = poprzedni.postep.findIndex((wpis) => wpis.slowkoId === slowkoId);
      if (indeks === -1) {
        return {
          ...poprzedni,
          postep: [...poprzedni.postep, nowyPostep]
        };
      }

      const kopia = [...poprzedni.postep];
      kopia[indeks] = nowyPostep;
      return {
        ...poprzedni,
        postep: kopia
      };
    });

    zapiszPostepWSupabase(nowyPostep, aktywnyUserId).catch((error) => {
      pokazBlad(error, 'Nie udało się zapisać postępu w Supabase.');
    });

    return nowyPostep;
  };

  const zapiszSesje = (kolekcjaId, wyniki) => {
    const aktywnyUserId = wymagajUserId();
    if (!aktywnyUserId) return null;

    const sesja = {
      id: crypto.randomUUID(),
      kolekcjaId,
      data: DZISIAJ(),
      powtorzone: wyniki.powtorzone,
      zapamietane: wyniki.zapamietane,
      zapomniane: wyniki.zapomniane,
      slowka: wyniki.slowka
    };

    setStan((poprzedni) => ({
      ...poprzedni,
      sesje: [sesja, ...poprzedni.sesje]
    }));

    zapiszSesjeWSupabase(sesja, aktywnyUserId).catch((error) => {
      setStan((poprzedni) => ({
        ...poprzedni,
        sesje: poprzedni.sesje.filter((wpis) => wpis.id !== sesja.id)
      }));
      pokazBlad(error, 'Nie udało się zapisać sesji w Supabase.');
    });

    return sesja;
  };

  const wyloguj = () => {
    wylogujZSupabase().catch((error) => {
      pokazBlad(error, 'Nie udało się wylogować.');
    });
  };

  if (!czySupabaseSkonfigurowany) {
    return (
      <main className="page-wrap flex min-h-screen items-center justify-center">
        <div className="panel max-w-xl px-6 py-10">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-red-600">
            Brak konfiguracji
          </p>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">Podłącz Supabase</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            Utwórz plik .env na podstawie .env.example i wpisz VITE_SUPABASE_URL oraz
            VITE_SUPABASE_PUBLISHABLE_KEY z panelu projektu Supabase.
          </p>
        </div>
      </main>
    );
  }

  if (czyAuthLadowanie) {
    return (
      <main className="page-wrap flex min-h-screen items-center justify-center">
        <div className="panel w-full max-w-xl animate-pulse px-6 py-10">
          <div className="mx-auto h-4 w-24 rounded bg-gray-100" />
          <div className="mx-auto mt-5 h-8 w-64 rounded bg-gray-100" />
          <div className="mx-auto mt-4 h-4 w-80 max-w-full rounded bg-gray-100" />
        </div>
      </main>
    );
  }

  if (!sesja) {
    return <Logowanie />;
  }

  return (
    <FlashlyContext.Provider
      value={{
        kolekcje,
        slowka,
        postep,
        sesje,
        dodajKolekcje,
        usunKolekcje,
        dodajSlowko,
        usunSlowko,
        aktualizujPostep,
        zapiszSesje,
        wyloguj,
        czyLadowanie,
        blad
      }}
    >
      {blad ? (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
          <div className="rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {blad}
          </div>
        </div>
      ) : null}
      {children}
    </FlashlyContext.Provider>
  );
};

export const useFlashly = () => {
  const context = useContext(FlashlyContext);

  if (!context) {
    throw new Error('useFlashly musi być używany wewnątrz FlashlyProvider.');
  }

  return context;
};
