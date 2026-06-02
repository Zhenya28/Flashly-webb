import { dataISO } from './daty';

export const PROG_OPANOWANE = 21;

export const obliczNastepnaPowtorka = (postep, ocena) => {
  if (typeof ocena !== 'number' || ocena < 0 || ocena > 5) {
    throw new Error('Ocena musi być liczbą z zakresu 0-5.');
  }

  const dzisiaj = dataISO();
  let {
    interwal,
    wspolczynnikLatwosci,
    liczbaPowtorzen,
    liczbaSukcesow = 0,
    liczbaWpadek = 0,
    ostatniaPowtorka = null,
    nastepnaPowtorka
  } = postep;

  if (ostatniaPowtorka === dzisiaj) {
    return {
      interwal,
      wspolczynnikLatwosci,
      liczbaPowtorzen,
      liczbaSukcesow,
      liczbaWpadek,
      ostatniaOcena: ocena,
      ostatniaPowtorka: dzisiaj,
      nastepnaPowtorka
    };
  }

  if (ocena < 3) {
    interwal = 1;
    liczbaPowtorzen = 0;
    liczbaWpadek += 1;
    wspolczynnikLatwosci = Math.max(1.3, wspolczynnikLatwosci - 0.2);
  } else {
    if (liczbaPowtorzen === 0) interwal = 1;
    else if (liczbaPowtorzen === 1) interwal = 6;
    else interwal = Math.round(interwal * wspolczynnikLatwosci);

    liczbaPowtorzen += 1;
    liczbaSukcesow += 1;
    wspolczynnikLatwosci = Math.max(
      1.3,
      wspolczynnikLatwosci + 0.1 - (5 - ocena) * 0.08
    );
  }

  const nastepna = new Date();
  nastepna.setDate(nastepna.getDate() + interwal);

  return {
    interwal,
    wspolczynnikLatwosci,
    liczbaPowtorzen,
    liczbaSukcesow,
    liczbaWpadek,
    ostatniaOcena: ocena,
    ostatniaPowtorka: dzisiaj,
    nastepnaPowtorka: dataISO(nastepna)
  };
};

export const czyZalegle = (postep) => {
  if (!postep) return true;
  const dzisiaj = dataISO();
  return postep.nastepnaPowtorka <= dzisiaj;
};

export const statusOpanowania = (postep) => {
  if (!postep) return 'nowe';

  const sukcesy = postep.liczbaSukcesow ?? postep.liczbaPowtorzen ?? 0;
  const wpadki = postep.liczbaWpadek ?? 0;
  const streak = postep.liczbaPowtorzen ?? 0;

  if (sukcesy === 0 && wpadki === 0) return 'nowe';
  if (streak === 0) return 'slabe';
  if (postep.interwal >= PROG_OPANOWANE) return 'opanowane';
  return 'w_trakcie';
};
