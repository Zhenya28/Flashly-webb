import { Trash2 } from 'lucide-react';
import KropkaStatusu from './KropkaStatusu';

const TabelaSlowek = ({ slowka, mapaPostepu, onDelete }) => (
  <div className="overflow-hidden">
    <div className="hidden grid-cols-[1.3fr_1.3fr_0.8fr_48px] gap-4 border-b border-gray-100 px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 md:grid">
      <span>Słowo</span>
      <span>Tłumaczenie</span>
      <span>Status</span>
      <span className="sr-only">Usuń</span>
    </div>

    {slowka.map((slowko) => (
      <div
        className="grid gap-3 border-b border-gray-100 px-5 py-4 last:border-b-0 md:grid-cols-[1.3fr_1.3fr_0.8fr_48px] md:items-center"
        key={slowko.id}
      >
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 md:hidden">
            Słowo
          </div>
          <div className="mt-1 text-base font-semibold text-gray-900 md:mt-0">
            {slowko.slowo}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 md:hidden">
            Tłumaczenie
          </div>
          <div className="mt-1 text-gray-600 md:mt-0">{slowko.tlumaczenie}</div>
        </div>

        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400 md:hidden">
            Status
          </div>
          <div className="mt-1 md:mt-0">
            <KropkaStatusu postep={mapaPostepu.get(slowko.id)} />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            className="btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700"
            onClick={() => onDelete(slowko.id)}
            type="button"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    ))}
  </div>
);

export default TabelaSlowek;
