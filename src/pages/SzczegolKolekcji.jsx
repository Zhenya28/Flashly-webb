import { ArrowLeft, Play, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ModalPotwierdzenie from '../components/ModalPotwierdzenie';
import ModalSlowko from '../components/ModalSlowko';
import Nawigacja from '../components/Nawigacja';
import PasekPostepu from '../components/PasekPostepu';
import PustyStan from '../components/PustyStan';
import TabelaSlowek from '../components/TabelaSlowek';
import { useFlashly } from '../context/FlashlyContext';
import {
  formatujLiczbeSlowek,
  pobierzMapePostepu,
  policzPostepKolekcji
} from '../utils/domena';

const SzczegolKolekcji = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const {
    kolekcje,
    slowka,
    postep,
    dodajSlowko,
    usunSlowko,
    usunKolekcje,
    czyLadowanie
  } = useFlashly();
  const [czyDodawanieOtwarte, setCzyDodawanieOtwarte] = useState(false);
  const [czyPotwierdzenieOtwarte, setCzyPotwierdzenieOtwarte] = useState(false);

  const kolekcja = kolekcje.find((element) => element.id === id);
  const slowkaKolekcji = slowka.filter((slowko) => slowko.kolekcjaId === id);
  const mapaPostepu = pobierzMapePostepu(postep);
  const statystyki = policzPostepKolekcji(slowkaKolekcji, mapaPostepu);

  if (!kolekcja && czyLadowanie) {
    return (
      <>
        <Nawigacja />
        <main className="page-wrap space-y-6">
          <div className="h-9 w-28 animate-pulse rounded bg-gray-100" />
          <section className="panel animate-pulse p-6 sm:p-7">
            <div className="mb-6 flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-gray-100" />
              <div className="space-y-3">
                <div className="h-7 w-48 rounded bg-gray-100" />
                <div className="h-4 w-28 rounded bg-gray-100" />
              </div>
            </div>
            <div className="h-2 max-w-xl rounded-full bg-gray-100" />
          </section>
        </main>
      </>
    );
  }

  if (!kolekcja) {
    return (
      <>
        <Nawigacja />
        <main className="page-wrap">
          <PustyStan
            akcja={
              <Link className="btn-primary" to="/">
                Wróć do kolekcji
              </Link>
            }
            opis="Wybrana kolekcja nie istnieje albo została już usunięta."
            tytul="Nie znaleziono kolekcji"
          />
        </main>
      </>
    );
  }

  const handleDodajSlowko = (formularz, czyZostac) => {
    dodajSlowko(id, formularz);
    if (!czyZostac) {
      setCzyDodawanieOtwarte(false);
    }
  };

  const handleUsunKolekcje = () => {
    usunKolekcje(id);
    navigate('/');
  };

  return (
    <>
      <Nawigacja />
      <main className="page-wrap space-y-6">
        <Link className="btn-ghost w-fit px-0" to="/">
          <ArrowLeft className="h-4 w-4" />
          Kolekcje
        </Link>

        <section className="panel p-6 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{kolekcja.emoji}</span>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{kolekcja.nazwa}</h1>
                  <p className="text-sm text-gray-500">{kolekcja.jezyk}</p>
                </div>
              </div>

              <div className="max-w-xl space-y-4">
                <PasekPostepu
                  podpis={`${statystyki.opanowane} z ${statystyki.razem} opanowanych`}
                  procent={statystyki.procent}
                />
                <div className="flex flex-wrap gap-3 text-sm text-gray-500">
                  <span className="rounded-full bg-gray-50 px-3 py-1">
                    {formatujLiczbeSlowek(statystyki.razem)}
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                    {formatujLiczbeSlowek(statystyki.zalegle)} czeka na powtórkę
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <button
                className="btn-primary"
                disabled={!slowkaKolekcji.length}
                onClick={() => navigate(`/kolekcja/${id}/sesja`)}
                type="button"
              >
                <Play className="h-4 w-4" />
                Rozpocznij naukę
              </button>
              <button
                className="btn-secondary"
                disabled={!slowkaKolekcji.length}
                onClick={() => navigate(`/kolekcja/${id}/sesja?tryb=trening`)}
                type="button"
                title="Przejdź przez całą kolekcję bez wpływu na harmonogram powtórek"
              >
                <Play className="h-4 w-4" />
                Trening (cała kolekcja)
              </button>
              <button
                className="btn-secondary"
                onClick={() => setCzyDodawanieOtwarte(true)}
                type="button"
              >
                <Plus className="h-4 w-4" />
                Dodaj słówko
              </button>
            </div>
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Słówka w kolekcji</h2>
              <p className="mt-1 text-sm text-gray-500">
                Dodawaj nowe fiszki i pilnuj statusu każdego hasła.
              </p>
            </div>
          </div>

          {slowkaKolekcji.length ? (
            <TabelaSlowek
              mapaPostepu={mapaPostepu}
              onDelete={usunSlowko}
              slowka={slowkaKolekcji}
            />
          ) : (
            <div className="px-5 py-10">
              <PustyStan
                akcja={
                  <button
                    className="btn-primary"
                    onClick={() => setCzyDodawanieOtwarte(true)}
                    type="button"
                  >
                    <Plus className="h-4 w-4" />
                    Dodaj pierwsze słówko
                  </button>
                }
                bezRamki
                opis="Ta kolekcja jeszcze czeka na pierwsze słówka. Dodaj kilka par i od razu uruchom sesję nauki."
                tytul="Brak słówek"
              />
            </div>
          )}
        </section>

        <div className="flex justify-end">
          <button
            className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => setCzyPotwierdzenieOtwarte(true)}
            type="button"
          >
            Usuń kolekcję
          </button>
        </div>
      </main>

      <ModalSlowko
        isOpen={czyDodawanieOtwarte}
        onClose={() => setCzyDodawanieOtwarte(false)}
        onSave={handleDodajSlowko}
      />
      <ModalPotwierdzenie
        etykietaPotwierdzenia="Usuń kolekcję"
        isOpen={czyPotwierdzenieOtwarte}
        onClose={() => setCzyPotwierdzenieOtwarte(false)}
        onConfirm={handleUsunKolekcje}
        opis="Ta operacja usunie też wszystkie słówka, postępy i zapisane sesje z tej kolekcji."
        tytul={`Usunąć kolekcję ${kolekcja.nazwa}?`}
      />
    </>
  );
};

export default SzczegolKolekcji;
