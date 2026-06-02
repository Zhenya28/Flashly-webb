import { describe, expect, it } from 'vitest';
import { PROG_OPANOWANE, czyZalegle, obliczNastepnaPowtorka, statusOpanowania } from './sm2';
import { pustyPostep } from './domena';
import { dataISO } from './daty';

const dzisiaj = dataISO();

const dataZPrzesunieciem = (dni) => {
  const data = new Date();
  data.setDate(data.getDate() + dni);
  return dataISO(data);
};

describe('obliczNastepnaPowtorka — pierwsza powtórka', () => {
  it('ocena 5 ustawia interwał na 1 dzień i zwiększa licznik powtórzeń', () => {
    const wynik = obliczNastepnaPowtorka(pustyPostep('s1'), 5);

    expect(wynik.interwal).toBe(1);
    expect(wynik.liczbaPowtorzen).toBe(1);
    expect(wynik.liczbaSukcesow).toBe(1);
    expect(wynik.liczbaWpadek).toBe(0);
    expect(wynik.wspolczynnikLatwosci).toBeGreaterThan(2.5);
  });

  it('ocena 0 nie zwiększa liczby powtórzeń i zapisuje wpadkę', () => {
    const wynik = obliczNastepnaPowtorka(pustyPostep('s1'), 0);

    expect(wynik.interwal).toBe(1);
    expect(wynik.liczbaPowtorzen).toBe(0);
    expect(wynik.liczbaWpadek).toBe(1);
    expect(wynik.wspolczynnikLatwosci).toBeLessThan(2.5);
  });
});

describe('obliczNastepnaPowtorka — kolejne powtórki', () => {
  it('druga powtórka z oceną 5 ustawia interwał na 6 dni', () => {
    const poPierwszej = obliczNastepnaPowtorka(pustyPostep('s1'), 5);
    const poDrugiej = obliczNastepnaPowtorka(
      { ...poPierwszej, ostatniaPowtorka: dataZPrzesunieciem(-1) },
      5
    );

    expect(poDrugiej.interwal).toBe(6);
    expect(poDrugiej.liczbaPowtorzen).toBe(2);
  });

  it('trzecia powtórka liczy interwał jako poprzedni × EF', () => {
    const poPierwszej = obliczNastepnaPowtorka(pustyPostep('s1'), 5);
    const poDrugiej = obliczNastepnaPowtorka(
      { ...poPierwszej, ostatniaPowtorka: dataZPrzesunieciem(-1) },
      5
    );
    const poTrzeciej = obliczNastepnaPowtorka(
      { ...poDrugiej, ostatniaPowtorka: dataZPrzesunieciem(-1) },
      5
    );

    const oczekiwany = Math.round(poDrugiej.interwal * poDrugiej.wspolczynnikLatwosci);
    expect(poTrzeciej.interwal).toBe(oczekiwany);
    expect(poTrzeciej.liczbaPowtorzen).toBe(3);
  });

  it('wpadka po serii sukcesów resetuje liczbę powtórzeń do 0', () => {
    const poPierwszej = obliczNastepnaPowtorka(pustyPostep('s1'), 5);
    const poDrugiej = obliczNastepnaPowtorka(
      { ...poPierwszej, ostatniaPowtorka: dataZPrzesunieciem(-1) },
      5
    );
    const poWpadce = obliczNastepnaPowtorka(
      { ...poDrugiej, ostatniaPowtorka: dataZPrzesunieciem(-1) },
      0
    );

    expect(poWpadce.liczbaPowtorzen).toBe(0);
    expect(poWpadce.interwal).toBe(1);
    expect(poWpadce.liczbaWpadek).toBe(1);
  });
});

describe('obliczNastepnaPowtorka — współczynnik łatwości', () => {
  it('nigdy nie spada poniżej 1.3 nawet po wielu wpadkach', () => {
    let postep = pustyPostep('s1');

    for (let i = 0; i < 30; i += 1) {
      postep = obliczNastepnaPowtorka(
        { ...postep, ostatniaPowtorka: dataZPrzesunieciem(-1) },
        0
      );
    }

    expect(postep.wspolczynnikLatwosci).toBe(1.3);
  });

  it('rośnie po ocenie 5 i spada po ocenie 3', () => {
    const startowy = pustyPostep('s1');
    const poPiatce = obliczNastepnaPowtorka(startowy, 5);
    const poTrojce = obliczNastepnaPowtorka(startowy, 3);

    expect(poPiatce.wspolczynnikLatwosci).toBeGreaterThan(2.5);
    expect(poTrojce.wspolczynnikLatwosci).toBeLessThan(2.5);
  });
});

describe('obliczNastepnaPowtorka — walidacja oceny', () => {
  it('rzuca błąd dla oceny poniżej 0', () => {
    expect(() => obliczNastepnaPowtorka(pustyPostep('s1'), -1)).toThrow();
  });

  it('rzuca błąd dla oceny powyżej 5', () => {
    expect(() => obliczNastepnaPowtorka(pustyPostep('s1'), 6)).toThrow();
  });

  it('rzuca błąd dla wartości nie będącej liczbą', () => {
    expect(() => obliczNastepnaPowtorka(pustyPostep('s1'), 'piec')).toThrow();
  });
});

describe('czyZalegle', () => {
  it('zwraca true dla karty bez postępu (nowa)', () => {
    expect(czyZalegle(null)).toBe(true);
    expect(czyZalegle(undefined)).toBe(true);
  });

  it('zwraca true gdy następna powtórka wypada dziś', () => {
    expect(czyZalegle({ nastepnaPowtorka: dzisiaj })).toBe(true);
  });

  it('zwraca true dla daty w przeszłości', () => {
    expect(czyZalegle({ nastepnaPowtorka: dataZPrzesunieciem(-3) })).toBe(true);
  });

  it('zwraca false dla daty w przyszłości', () => {
    expect(czyZalegle({ nastepnaPowtorka: dataZPrzesunieciem(7) })).toBe(false);
  });
});

describe('statusOpanowania', () => {
  it('zwraca "nowe" dla karty bez historii', () => {
    expect(statusOpanowania(null)).toBe('nowe');
    expect(statusOpanowania({ liczbaSukcesow: 0, liczbaWpadek: 0 })).toBe('nowe');
  });

  it('zwraca "slabe" gdy seria powtórzeń jest zerwana (po wpadce)', () => {
    expect(
      statusOpanowania({ liczbaSukcesow: 3, liczbaWpadek: 1, liczbaPowtorzen: 0, interwal: 1 })
    ).toBe('slabe');
  });

  it('zwraca "opanowane" gdy interwał osiągnął próg', () => {
    expect(
      statusOpanowania({
        liczbaSukcesow: 5,
        liczbaWpadek: 0,
        liczbaPowtorzen: 5,
        interwal: PROG_OPANOWANE
      })
    ).toBe('opanowane');
  });

  it('zwraca "w_trakcie" dla karty z postępem ale poniżej progu', () => {
    expect(
      statusOpanowania({
        liczbaSukcesow: 2,
        liczbaWpadek: 0,
        liczbaPowtorzen: 2,
        interwal: 6
      })
    ).toBe('w_trakcie');
  });
});
