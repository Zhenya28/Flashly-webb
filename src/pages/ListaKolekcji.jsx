import { Plus } from 'lucide-react';
import { useState } from 'react';
import KartaKolekcji from '../components/KartaKolekcji';
import ModalKolekcja from '../components/ModalKolekcja';
import Nawigacja from '../components/Nawigacja';
import PustyStan from '../components/PustyStan';
import { useFlashly } from '../context/FlashlyContext';
import { pobierzMapePostepu, policzPostepKolekcji } from '../utils/domena';

const SzkieletKolekcji = () => (
  <div className="panel h-full min-h-48 animate-pulse p-5">
    <div className="mb-5 h-10 w-10 rounded-full bg-gray-100" />
    <div className="h-5 w-2/3 rounded bg-gray-100" />
    <div className="mt-3 h-4 w-1/3 rounded bg-gray-100" />
    <div className="mt-8 h-2 rounded-full bg-gray-100" />
    <div className="mt-6 flex justify-between gap-4">
      <div className="h-4 w-24 rounded bg-gray-100" />
      <div className="h-4 w-20 rounded bg-gray-100" />
    </div>
  </div>
);

const ListaKolekcji = () => {
  const { kolekcje, slowka, postep, dodajKolekcje, czyLadowanie } = useFlashly();
  const [czyModalOtwarty, setCzyModalOtwarty] = useState(false);

  const mapaPostepu = pobierzMapePostepu(postep);
  const kolekcjeZMetrykami = kolekcje.map((kolekcja) => {
    const slowkaKolekcji = slowka.filter((slowko) => slowko.kolekcjaId === kolekcja.id);

    return {
      ...kolekcja,
      statystyki: policzPostepKolekcji(slowkaKolekcji, mapaPostepu)
    };
  });

  const utworzKolekcje = (dane) => {
    if (czyLadowanie) return;
    dodajKolekcje(dane);
    setCzyModalOtwarty(false);
  };

  return (
    <>
      <Nawigacja />
      <main className="page-wrap space-y-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-gray-900">Twoje kolekcje</h1>
            <p className="max-w-2xl text-sm leading-6 text-gray-500">
              Twórz zestawy, wracaj do zaległych fiszek i obserwuj, jak rośnie
              procent opanowania.
            </p>
          </div>

          <button
            className="btn-primary"
            disabled={czyLadowanie}
            onClick={() => setCzyModalOtwarty(true)}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Nowa kolekcja
          </button>
        </section>

        {czyLadowanie ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <SzkieletKolekcji />
            <SzkieletKolekcji />
            <SzkieletKolekcji />
          </section>
        ) : kolekcjeZMetrykami.length ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {kolekcjeZMetrykami.map((kolekcja) => (
              <KartaKolekcji
                key={kolekcja.id}
                kolekcja={kolekcja}
                statystyki={kolekcja.statystyki}
              />
            ))}
          </section>
        ) : (
          <PustyStan
            akcja={
              <button
                className="btn-primary"
                onClick={() => setCzyModalOtwarty(true)}
                type="button"
              >
                <Plus className="h-4 w-4" />
                Utwórz pierwszą kolekcję
              </button>
            }
            ikonka="📚"
            opis="Nie masz jeszcze żadnych kolekcji. Zacznij od jednego zestawu i od razu dorzuć do niego pierwsze słówka."
            tytul="Nie masz jeszcze żadnych kolekcji"
          />
        )}
      </main>

      <ModalKolekcja
        isOpen={czyModalOtwarty}
        onClose={() => setCzyModalOtwarty(false)}
        onSave={utworzKolekcje}
      />
    </>
  );
};

export default ListaKolekcji;
