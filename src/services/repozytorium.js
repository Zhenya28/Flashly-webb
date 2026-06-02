import { supabase } from '../lib/supabase';

const wymagajSupabase = () => {
  if (!supabase) {
    throw new Error('Brak konfiguracji Supabase w pliku .env.');
  }

  return supabase;
};

const sprawdzBlad = ({ error }) => {
  if (error) {
    throw error;
  }
};

const kolekcjaZBazy = (wiersz) => ({
  id: wiersz.id,
  nazwa: wiersz.nazwa,
  jezyk: wiersz.jezyk,
  emoji: wiersz.emoji,
  dataUtworzenia: wiersz.data_utworzenia
});

const kolekcjaDoBazy = (kolekcja, userId) => ({
  id: kolekcja.id,
  nazwa: kolekcja.nazwa,
  jezyk: kolekcja.jezyk,
  emoji: kolekcja.emoji,
  data_utworzenia: kolekcja.dataUtworzenia,
  user_id: userId
});

const slowkoZBazy = (wiersz) => ({
  id: wiersz.id,
  kolekcjaId: wiersz.kolekcja_id,
  slowo: wiersz.slowo,
  tlumaczenie: wiersz.tlumaczenie
});

const slowkoDoBazy = (slowko, userId) => ({
  id: slowko.id,
  kolekcja_id: slowko.kolekcjaId,
  slowo: slowko.slowo,
  tlumaczenie: slowko.tlumaczenie,
  user_id: userId
});

const postepZBazy = (wiersz) => {
  const liczbaPowtorzen = wiersz.liczba_powtorzen ?? 0;
  const liczbaSukcesow = Math.max(wiersz.liczba_sukcesow ?? 0, liczbaPowtorzen);

  return {
    slowkoId: wiersz.slowko_id,
    interwal: wiersz.interwal,
    wspolczynnikLatwosci: Number(wiersz.wspolczynnik_latwosci),
    nastepnaPowtorka: wiersz.nastepna_powtorka,
    liczbaPowtorzen,
    liczbaSukcesow,
    liczbaWpadek: wiersz.liczba_wpadek ?? 0,
    ostatniaOcena: wiersz.ostatnia_ocena ?? null,
    ostatniaPowtorka: wiersz.ostatnia_powtorka ?? null
  };
};

const postepDoBazy = (wpis, userId) => ({
  slowko_id: wpis.slowkoId,
  interwal: wpis.interwal,
  wspolczynnik_latwosci: wpis.wspolczynnikLatwosci,
  nastepna_powtorka: wpis.nastepnaPowtorka,
  liczba_powtorzen: wpis.liczbaPowtorzen,
  liczba_sukcesow: wpis.liczbaSukcesow ?? 0,
  liczba_wpadek: wpis.liczbaWpadek ?? 0,
  ostatnia_ocena: wpis.ostatniaOcena ?? null,
  ostatnia_powtorka: wpis.ostatniaPowtorka ?? null,
  user_id: userId
});

const sesjaZBazy = (wiersz) => ({
  id: wiersz.id,
  kolekcjaId: wiersz.kolekcja_id,
  data: wiersz.data,
  powtorzone: wiersz.powtorzone,
  zapamietane: wiersz.zapamietane,
  zapomniane: wiersz.zapomniane,
  slowka: wiersz.slowka ?? []
});

const sesjaDoBazy = (sesja, userId) => ({
  id: sesja.id,
  kolekcja_id: sesja.kolekcjaId,
  data: sesja.data,
  powtorzone: sesja.powtorzone,
  zapamietane: sesja.zapamietane,
  zapomniane: sesja.zapomniane,
  slowka: sesja.slowka ?? [],
  user_id: userId
});

export const pobierzDaneZSupabase = async () => {
  const klient = wymagajSupabase();

  const [kolekcje, slowka, postep, sesje] = await Promise.all([
    klient.from('kolekcje').select('*').order('data_utworzenia', { ascending: false }),
    klient.from('slowka').select('*').order('data_utworzenia', { ascending: false }),
    klient.from('postep').select('*').order('updated_at', { ascending: false }),
    klient
      .from('sesje')
      .select('*')
      .order('data', { ascending: false })
      .order('data_utworzenia', { ascending: false })
  ]);

  [kolekcje, slowka, postep, sesje].forEach(sprawdzBlad);

  return {
    kolekcje: kolekcje.data.map(kolekcjaZBazy),
    slowka: slowka.data.map(slowkoZBazy),
    postep: postep.data.map(postepZBazy),
    sesje: sesje.data.map(sesjaZBazy)
  };
};

export const dodajKolekcjeWSupabase = async (kolekcja, userId) => {
  const wynik = await wymagajSupabase().from('kolekcje').insert(kolekcjaDoBazy(kolekcja, userId));
  sprawdzBlad(wynik);
};

export const usunKolekcjeZSupabase = async (kolekcjaId) => {
  const wynik = await wymagajSupabase().from('kolekcje').delete().eq('id', kolekcjaId);
  sprawdzBlad(wynik);
};

export const dodajSlowkoWSupabase = async (slowko, userId) => {
  const wynik = await wymagajSupabase().from('slowka').insert(slowkoDoBazy(slowko, userId));
  sprawdzBlad(wynik);
};

export const usunSlowkoZSupabase = async (slowkoId) => {
  const wynik = await wymagajSupabase().from('slowka').delete().eq('id', slowkoId);
  sprawdzBlad(wynik);
};

export const zapiszPostepWSupabase = async (wpis, userId) => {
  const wynik = await wymagajSupabase()
    .from('postep')
    .upsert(postepDoBazy(wpis, userId), { onConflict: 'slowko_id' });
  sprawdzBlad(wynik);
};

export const zapiszSesjeWSupabase = async (sesja, userId) => {
  const wynik = await wymagajSupabase().from('sesje').insert(sesjaDoBazy(sesja, userId));
  sprawdzBlad(wynik);
};
