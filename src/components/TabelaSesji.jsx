import { formatujDate } from '../utils/domena';

const TabelaSesji = ({ sesje, kolekcjeMapa }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full text-left">
      <thead>
        <tr className="border-b border-gray-100 text-xs uppercase tracking-[0.08em] text-gray-400">
          <th className="px-5 py-3 font-semibold">Data</th>
          <th className="px-5 py-3 font-semibold">Kolekcja</th>
          <th className="px-5 py-3 font-semibold">Powtórzone</th>
          <th className="px-5 py-3 font-semibold">Zapamiętane</th>
        </tr>
      </thead>
      <tbody>
        {sesje.map((sesja) => (
          <tr className="border-b border-gray-100 last:border-b-0" key={sesja.id}>
            <td className="px-5 py-4 text-sm text-gray-600">{formatujDate(sesja.data)}</td>
            <td className="px-5 py-4 font-semibold text-gray-900">
              {kolekcjeMapa.get(sesja.kolekcjaId)?.nazwa ?? 'Usunięta kolekcja'}
            </td>
            <td className="px-5 py-4 text-sm text-gray-600">{sesja.powtorzone}</td>
            <td className="px-5 py-4 text-sm text-green-600">{sesja.zapamietane}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default TabelaSesji;
