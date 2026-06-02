import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import PasekPostepu from './PasekPostepu';
import { formatujDate, formatujLiczbeSlowek } from '../utils/domena';

const KartaKolekcji = ({ kolekcja, statystyki }) => (
  <Link
    className="panel group flex h-full flex-col gap-5 p-5 transition-transform duration-200 hover:-translate-y-1"
    to={`/kolekcja/${kolekcja.id}`}
  >
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="mb-3 text-3xl">{kolekcja.emoji}</div>
        <h2 className="text-xl font-bold text-gray-900">{kolekcja.nazwa}</h2>
        <p className="mt-1 text-sm text-gray-500">{kolekcja.jezyk}</p>
      </div>
      <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-600">
        {formatujLiczbeSlowek(statystyki.razem)}
      </span>
    </div>

    <PasekPostepu
      podpis={`${statystyki.opanowane} z ${statystyki.razem} opanowanych`}
      procent={statystyki.procent}
    />

    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
      <span className="inline-flex items-center gap-2">
        <Clock3 className="h-4 w-4" />
        {formatujLiczbeSlowek(statystyki.zalegle)} czeka dzisiaj
      </span>
      <span className="inline-flex items-center gap-2">
        <CalendarDays className="h-4 w-4" />
        {formatujDate(kolekcja.dataUtworzenia)}
      </span>
    </div>

    <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
      Otwórz kolekcję
      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
    </span>
  </Link>
);

export default KartaKolekcji;
