import { dataISO } from './daty';
import { PROG_OPANOWANE, czyZalegle, statusOpanowania } from './sm2';

export const JEZYKI = [
  { jezyk: 'Angielski', emoji: '🇬🇧' },
  { jezyk: 'Hiszpański', emoji: '🇪🇸' },
  { jezyk: 'Francuski', emoji: '🇫🇷' },
  { jezyk: 'Niemiecki', emoji: '🇩🇪' },
  { jezyk: 'Włoski', emoji: '🇮🇹' },
  { jezyk: 'Japoński', emoji: '🇯🇵' },
  { jezyk: 'Inny', emoji: '🌐' }
];

export const DZISIAJ = () => dataISO();

export const pustyPostep = (slowkoId) => ({
  slowkoId,
  interwal: 1,
  wspolczynnikLatwosci: 2.5,
  nastepnaPowtorka: DZISIAJ(),
  liczbaPowtorzen: 0,
  liczbaSukcesow: 0,
  liczbaWpadek: 0,
  ostatniaOcena: null,
  ostatniaPowtorka: null
});

export const pobierzMapePostepu = (postep) =>
  new Map(postep.map((wpis) => [wpis.slowkoId, wpis]));

export const policzPostepKolekcji = (slowka, mapaPostepu) => {
  const razem = slowka.length;
  const opanowane = slowka.filter(
    (slowko) => statusOpanowania(mapaPostepu.get(slowko.id)) === 'opanowane'
  ).length;
  const zalegle = slowka.filter((slowko) => czyZalegle(mapaPostepu.get(slowko.id))).length;

  const sumaDojrzalosci = slowka.reduce((suma, slowko) => {
    const wpis = mapaPostepu.get(slowko.id);
    if (!wpis) return suma;
    return suma + Math.min((wpis.interwal ?? 0) / PROG_OPANOWANE, 1);
  }, 0);

  return {
    razem,
    opanowane,
    procent: razem ? Math.round((sumaDojrzalosci / razem) * 100) : 0,
    zalegle
  };
};

export const potasuj = (lista) => {
  const kopia = [...lista];

  for (let indeks = kopia.length - 1; indeks > 0; indeks -= 1) {
    const losowyIndeks = Math.floor(Math.random() * (indeks + 1));
    [kopia[indeks], kopia[losowyIndeks]] = [kopia[losowyIndeks], kopia[indeks]];
  }

  return kopia;
};

const odmien = (liczba, pojedyncza, podwojna, mnoga) => {
  const dziesiatki = liczba % 100;
  const jednosci = liczba % 10;

  if (liczba === 1) return pojedyncza;
  if (dziesiatki >= 12 && dziesiatki <= 14) return mnoga;
  if (jednosci >= 2 && jednosci <= 4) return podwojna;
  return mnoga;
};

export const formatujLiczbeSlowek = (liczba) =>
  `${liczba} ${odmien(liczba, 'słówko', 'słówka', 'słówek')}`;

export const formatujLiczbeSesji = (liczba) =>
  `${liczba} ${odmien(liczba, 'sesja', 'sesje', 'sesji')}`;

export const formatujDate = (wartosc) => {
  try {
    return new Intl.DateTimeFormat('pl-PL', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).format(new Date(wartosc));
  } catch {
    return wartosc;
  }
};

export const pobierzOstatniePodsumowanie = (sesje, kolekcjaId) => {
  const ostatniaSesja = sesje.find(
    (sesja) => sesja.kolekcjaId === kolekcjaId && Array.isArray(sesja.slowka)
  );

  if (!ostatniaSesja) return null;

  return {
    powtorzone: ostatniaSesja.powtorzone,
    zapamietane: ostatniaSesja.zapamietane,
    zapomniane: ostatniaSesja.zapomniane,
    slowka: ostatniaSesja.slowka
  };
};
