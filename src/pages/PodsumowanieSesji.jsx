import { CircleCheck, CircleX, RotateCcw } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import KafelekStatystyki from '../components/KafelekStatystyki';
import { useFlashly } from '../context/FlashlyContext';
import { pobierzOstatniePodsumowanie } from '../utils/domena';

const PodsumowanieSesji = () => {
  const { id } = useParams();
  const location = useLocation();
  const { sesje, czyLadowanie } = useFlashly();
  const wyniki = location.state?.wyniki ?? pobierzOstatniePodsumowanie(sesje, id);

  if (!wyniki && czyLadowanie) {
    return (
      <main className="page-wrap">
        <div className="panel animate-pulse px-6 py-12 text-center">
          <div className="mx-auto h-16 w-16 rounded-full bg-gray-100" />
          <div className="mx-auto mt-6 h-8 w-64 rounded bg-gray-100" />
          <div className="mx-auto mt-4 h-4 w-80 max-w-full rounded bg-gray-100" />
        </div>
      </main>
    );
  }

  if (!wyniki) {
    return (
      <main className="page-wrap">
        <div className="panel px-6 py-12 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Brak podsumowania</h1>
          <p className="mt-3 text-sm leading-6 text-gray-500">
            To podsumowanie jest dostępne po zakończeniu sesji nauki.
          </p>
          <div className="mt-6">
            <Link className="btn-primary" to={`/kolekcja/${id}`}>
              Wróć do kolekcji
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="page-wrap space-y-8">
      <section className="space-y-2 text-center">
        <h1 className="text-4xl font-bold text-gray-900">Sesja zakończona!</h1>
        <p className="text-sm leading-6 text-gray-500">
          Dobra robota. Zobacz, jak poszła ta runda i wskocz od razu w kolejną.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <KafelekStatystyki
          akcent="blue"
          etykieta="Powtórzone"
          opis="Liczba kart w tej sesji."
          wartosc={wyniki.powtorzone}
        />
        <KafelekStatystyki
          akcent="green"
          etykieta="Zapamiętane"
          opis="Karty ocenione jako trudne lub zapamiętane."
          wartosc={wyniki.zapamietane}
        />
        <KafelekStatystyki
          akcent="amber"
          etykieta="Zapomniane"
          opis="Karty, do których warto szybko wrócić."
          wartosc={wyniki.zapomniane}
        />
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-xl font-bold text-gray-900">Przebieg sesji</h2>
        </div>

        <div>
          {wyniki.slowka.map((slowko) => (
            <div
              className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 last:border-b-0"
              key={slowko.id}
            >
              <div>
                <div className="font-semibold text-gray-900">{slowko.slowo}</div>
                <div className="text-sm text-gray-500">{slowko.tlumaczenie}</div>
              </div>
              {slowko.ocena >= 3 ? (
                <CircleCheck className="h-6 w-6 text-green-600" />
              ) : (
                <CircleX className="h-6 w-6 text-red-600" />
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link className="btn-secondary" to={`/kolekcja/${id}/sesja`}>
          <RotateCcw className="h-4 w-4" />
          Ucz się ponownie
        </Link>
        <Link className="btn-primary" to={`/kolekcja/${id}`}>
          Wróć do kolekcji
        </Link>
      </div>
    </main>
  );
};

export default PodsumowanieSesji;
