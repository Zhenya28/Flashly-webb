import { statusOpanowania } from '../utils/sm2';

const statusy = {
  nowe: {
    etykieta: 'Nowe',
    klasy: 'bg-gray-300 text-gray-500'
  },
  slabe: {
    etykieta: 'Słabe',
    klasy: 'bg-red-600 text-red-600'
  },
  w_trakcie: {
    etykieta: 'W trakcie',
    klasy: 'bg-amber-600 text-amber-600'
  },
  opanowane: {
    etykieta: 'Opanowane',
    klasy: 'bg-green-600 text-green-600'
  }
};

const KropkaStatusu = ({ postep, pokazEtykiete = true }) => {
  const status = statusOpanowania(postep);
  const dane = statusy[status];

  return (
    <span className="inline-flex items-center gap-2 text-sm text-gray-500">
      <span className={`h-2.5 w-2.5 rounded-full ${dane.klasy.split(' ')[0]}`} />
      {pokazEtykiete ? <span>{dane.etykieta}</span> : null}
    </span>
  );
};

export default KropkaStatusu;
