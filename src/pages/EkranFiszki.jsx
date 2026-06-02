import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import PustyStan from '../components/PustyStan';
import PasekPostepu from '../components/PasekPostepu';
import { useFlashly } from '../context/FlashlyContext';
import { pobierzMapePostepu, potasuj } from '../utils/domena';
import { czyZalegle } from '../utils/sm2';

const EkranFiszki = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const tryb = searchParams.get('tryb');
  const czyTrening = tryb === 'trening';
  const { kolekcje, slowka, postep, aktualizujPostep, zapiszSesje, czyLadowanie } =
    useFlashly();
  const [karty, setKarty] = useState([]);
  const [indeks, setIndeks] = useState(0);
  const [czyPokazanoTlumaczenie, setCzyPokazanoTlumaczenie] = useState(false);
  const [wyniki, setWyniki] = useState([]);

  const kolekcja = kolekcje.find((element) => element.id === id);
  const slowkaKolekcji = slowka.filter((slowko) => slowko.kolekcjaId === id);
  const mapaPostepu = pobierzMapePostepu(postep);
  const zalegleSlowka = slowkaKolekcji.filter((slowko) => czyZalegle(mapaPostepu.get(slowko.id)));
  const startowaLista = czyTrening ? slowkaKolekcji : zalegleSlowka;

  useEffect(() => {
    if (czyLadowanie) return;
    setKarty(potasuj(startowaLista));
    setIndeks(0);
    setCzyPokazanoTlumaczenie(false);
    setWyniki([]);
  }, [czyLadowanie, id, slowka.length, czyTrening]);

  if (czyLadowanie) {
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

  if (!kolekcja || !slowkaKolekcji.length) {
    return (
      <main className="page-wrap min-h-screen flex items-center justify-center">
        <PustyStan
          akcja={
            <button
              className="btn-primary"
              onClick={() => navigate(`/kolekcja/${id}`)}
              type="button"
            >
              Wróć do kolekcji
            </button>
          }
          opis="Najpierw dodaj słówka do kolekcji, żeby wystartować pierwszą sesję."
          tytul="Brak kart do nauki"
        />
      </main>
    );
  }

  if (!czyTrening && !zalegleSlowka.length) {
    return (
      <main className="page-wrap min-h-screen flex items-center justify-center">
        <PustyStan
          akcja={
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                className="btn-primary"
                onClick={() => navigate(`/kolekcja/${id}/sesja?tryb=trening`)}
                type="button"
              >
                Trenuj całą kolekcję
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate(`/kolekcja/${id}`)}
                type="button"
              >
                Wróć do kolekcji
              </button>
            </div>
          }
          opis="Wszystkie słówka są rozplanowane na kolejne dni. Możesz przejść je w trybie treningowym – nie wpłynie to na harmonogram powtórek."
          tytul="Na dziś wszystko zrobione"
        />
      </main>
    );
  }

  const karta = karty[indeks];

  if (!karta) {
    return (
      <main className="page-wrap flex min-h-screen items-center justify-center">
        <div className="panel w-full max-w-xl px-6 py-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-600">
            Flashly
          </p>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Przygotowuję sesję</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            Układam fiszki i ustawiam kolejność kart na dzisiejszą powtórkę.
          </p>
        </div>
      </main>
    );
  }

  const ocenKarte = (ocena) => {
    const aktualnaKarta = karty[indeks];

    if (!czyTrening) {
      aktualizujPostep(aktualnaKarta.id, ocena);
    }

    const noweWyniki = [
      ...wyniki,
      {
        ...aktualnaKarta,
        ocena
      }
    ];

    if (indeks === karty.length - 1) {
      if (czyTrening) {
        navigate(`/kolekcja/${id}`);
        return;
      }

      const podsumowanie = {
        powtorzone: noweWyniki.length,
        zapamietane: noweWyniki.filter((wynik) => wynik.ocena >= 3).length,
        zapomniane: noweWyniki.filter((wynik) => wynik.ocena < 3).length,
        slowka: noweWyniki
      };

      zapiszSesje(id, podsumowanie);
      navigate(`/kolekcja/${id}/podsumowanie`, { state: { wyniki: podsumowanie } });
      return;
    }

    setWyniki(noweWyniki);
    setIndeks((poprzedni) => poprzedni + 1);
    setCzyPokazanoTlumaczenie(false);
  };

  return (
    <main className="page-wrap flex min-h-screen flex-col justify-center gap-8">
      <div className="flex items-center justify-between gap-4">
        <button
          className="btn-ghost px-0"
          onClick={() => navigate(`/kolekcja/${id}`)}
          type="button"
        >
          <X className="h-4 w-4" />
          Zakończ
        </button>
        <div className="text-right text-sm text-gray-500">
          <div className="font-semibold text-gray-900">
            Karta {indeks + 1} z {karty.length}
          </div>
          <div>{czyTrening ? 'Trening (cała kolekcja)' : 'Sesja zaległych powtórek'}</div>
        </div>
      </div>

      <PasekPostepu procent={Math.round((indeks / karty.length) * 100)} />

      <section className="mx-auto flex min-h-[320px] w-full max-w-3xl flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white px-6 py-12 text-center shadow-[0_8px_24px_-10px_rgba(15,23,42,0.12)]">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
            {czyPokazanoTlumaczenie ? karta.tlumaczenie : karta.slowo}
          </h1>
          <p className="text-sm leading-6 text-gray-500">
            {czyPokazanoTlumaczenie
              ? 'Oceń, jak dobrze pamiętasz to słówko.'
              : 'Spróbuj przypomnieć sobie tłumaczenie zanim odkryjesz drugą stronę.'}
          </p>
        </div>
      </section>

      {czyPokazanoTlumaczenie ? (
        <div className="mx-auto grid w-full max-w-3xl gap-3 sm:grid-cols-3">
          <button
            className="rounded-lg bg-red-50 px-6 py-3 font-semibold text-red-600 transition-colors hover:bg-red-100"
            onClick={() => ocenKarte(0)}
            type="button"
          >
            Nie pamiętam
          </button>
          <button
            className="rounded-lg bg-amber-50 px-6 py-3 font-semibold text-amber-600 transition-colors hover:bg-amber-100"
            onClick={() => ocenKarte(3)}
            type="button"
          >
            Trudne
          </button>
          <button
            className="rounded-lg bg-green-50 px-6 py-3 font-semibold text-green-600 transition-colors hover:bg-green-100"
            onClick={() => ocenKarte(5)}
            type="button"
          >
            Pamiętam
          </button>
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-3xl justify-center">
          <button
            className="btn-primary w-full sm:w-auto"
            onClick={() => setCzyPokazanoTlumaczenie(true)}
            type="button"
          >
            Pokaż tłumaczenie
          </button>
        </div>
      )}
    </main>
  );
};

export default EkranFiszki;
