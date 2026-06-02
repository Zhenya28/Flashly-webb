import KafelekStatystyki from '../components/KafelekStatystyki';
import Nawigacja from '../components/Nawigacja';
import PasekPostepu from '../components/PasekPostepu';
import PustyStan from '../components/PustyStan';
import TabelaSesji from '../components/TabelaSesji';
import { useFlashly } from '../context/FlashlyContext';
import {
  formatujLiczbeSesji,
  formatujLiczbeSlowek,
  pobierzMapePostepu,
  policzPostepKolekcji
} from '../utils/domena';
import { PROG_OPANOWANE, statusOpanowania } from '../utils/sm2';

const SzkieletStatystyki = () => (
  <div className="panel animate-pulse p-5">
    <div className="mb-4 h-6 w-32 rounded-full bg-gray-100" />
    <div className="h-8 w-24 rounded bg-gray-100" />
    <div className="mt-3 h-4 w-full rounded bg-gray-100" />
    <div className="mt-2 h-4 w-2/3 rounded bg-gray-100" />
  </div>
);

const Statystyki = () => {
  const { kolekcje, slowka, postep, sesje, czyLadowanie } = useFlashly();
  const mapaPostepu = pobierzMapePostepu(postep);
  const kolekcjeMapa = new Map(kolekcje.map((kolekcja) => [kolekcja.id, kolekcja]));

  const zestawienieKolekcji = kolekcje.map((kolekcja) => {
    const slowkaKolekcji = slowka.filter((slowko) => slowko.kolekcjaId === kolekcja.id);

    return {
      ...kolekcja,
      statystyki: policzPostepKolekcji(slowkaKolekcji, mapaPostepu)
    };
  });

  const lacznieSlowek = slowka.length;
  const lacznieSesji = sesje.length;
  const lacznieOpanowanych = zestawienieKolekcji.reduce(
    (suma, kolekcja) => suma + kolekcja.statystyki.opanowane,
    0
  );
  const ogolnyProcent = lacznieSlowek
    ? Math.round((lacznieOpanowanych / lacznieSlowek) * 100)
    : 0;

  const licznikStatusow = slowka.reduce(
    (suma, slowko) => {
      const status = statusOpanowania(mapaPostepu.get(slowko.id));
      suma[status] += 1;
      return suma;
    },
    { nowe: 0, slabe: 0, w_trakcie: 0, opanowane: 0 }
  );

  return (
    <>
      <Nawigacja />
      <main className="page-wrap space-y-8">
        <section className="space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">Twoje postępy</h1>
          <p className="max-w-2xl text-sm leading-6 text-gray-500">
            Zbiorczy widok wszystkich kolekcji, ostatnich sesji i poziomu opanowania.
          </p>
        </section>

        {czyLadowanie ? (
          <section className="grid gap-4 md:grid-cols-3">
            <SzkieletStatystyki />
            <SzkieletStatystyki />
            <SzkieletStatystyki />
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-3">
            <KafelekStatystyki
              akcent="blue"
              etykieta="Łączna liczba słówek"
              opis="Wszystkie fiszki ze wszystkich kolekcji."
              wartosc={formatujLiczbeSlowek(lacznieSlowek)}
            />
            <KafelekStatystyki
              akcent="amber"
              etykieta="Łączna liczba sesji"
              opis="Każda zakończona sesja nauki zapisuje się w historii."
              wartosc={formatujLiczbeSesji(lacznieSesji)}
            />
            <KafelekStatystyki
              akcent="green"
              etykieta="Ogólny poziom"
              opis={`Odsetek słówek z interwałem co najmniej ${PROG_OPANOWANE} dni.`}
              wartosc={`${ogolnyProcent}%`}
            />
          </section>
        )}

        {czyLadowanie ? (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <SzkieletStatystyki />
            <SzkieletStatystyki />
            <SzkieletStatystyki />
            <SzkieletStatystyki />
          </section>
        ) : (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KafelekStatystyki
              akcent="gray"
              etykieta="Nowe"
              opis="Jeszcze niepowtarzane — czekają na pierwszą sesję."
              wartosc={licznikStatusow.nowe}
            />
            <KafelekStatystyki
              akcent="red"
              etykieta="Słabe"
              opis="Ostatnia ocena poniżej progu — wymagają uwagi."
              wartosc={licznikStatusow.slabe}
            />
            <KafelekStatystyki
              akcent="amber"
              etykieta="W trakcie"
              opis={`Uczysz się — interwał poniżej ${PROG_OPANOWANE} dni.`}
              wartosc={licznikStatusow.w_trakcie}
            />
            <KafelekStatystyki
              akcent="green"
              etykieta="Opanowane"
              opis={`Interwał co najmniej ${PROG_OPANOWANE} dni.`}
              wartosc={licznikStatusow.opanowane}
            />
          </section>
        )}

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="panel overflow-hidden">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-xl font-bold text-gray-900">Kolekcje</h2>
            </div>

            {czyLadowanie ? (
              <div className="space-y-4 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-gray-100" />
                <div className="h-2 animate-pulse rounded-full bg-gray-100" />
                <div className="h-5 w-1/2 animate-pulse rounded bg-gray-100" />
                <div className="h-2 animate-pulse rounded-full bg-gray-100" />
              </div>
            ) : zestawienieKolekcji.length ? (
              <div>
                {zestawienieKolekcji.map((kolekcja) => (
                  <div
                    className="border-b border-gray-100 px-5 py-4 last:border-b-0"
                    key={kolekcja.id}
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <span className="text-2xl">{kolekcja.emoji}</span>
                      <div>
                        <div className="font-semibold text-gray-900">{kolekcja.nazwa}</div>
                        <div className="text-sm text-gray-500">{kolekcja.jezyk}</div>
                      </div>
                    </div>
                    <PasekPostepu
                      podpis={`${kolekcja.statystyki.opanowane} z ${kolekcja.statystyki.razem} opanowanych`}
                      procent={kolekcja.statystyki.procent}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 py-8">
                <PustyStan
                  bezRamki
                  opis="Statystyki zaczną rosnąć, gdy utworzysz pierwszą kolekcję i przejdziesz przez kilka sesji."
                  tytul="Jeszcze nic tu nie ma"
                />
              </div>
            )}
          </div>

          <div className="panel overflow-hidden">
            <div className="border-b border-gray-100 px-5 py-4">
              <h2 className="text-xl font-bold text-gray-900">Ostatnie sesje</h2>
            </div>

            {czyLadowanie ? (
              <div className="space-y-4 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-gray-100" />
                <div className="h-5 w-2/3 animate-pulse rounded bg-gray-100" />
                <div className="h-5 w-1/2 animate-pulse rounded bg-gray-100" />
              </div>
            ) : sesje.length ? (
              <TabelaSesji kolekcjeMapa={kolekcjeMapa} sesje={sesje.slice(0, 8)} />
            ) : (
              <div className="px-5 py-8">
                <PustyStan
                  bezRamki
                  opis="Po zakończonej sesji w tym miejscu pojawi się historia powtórek."
                  tytul="Brak zapisanych sesji"
                />
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
};

export default Statystyki;
