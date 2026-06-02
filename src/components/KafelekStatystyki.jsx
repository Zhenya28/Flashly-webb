const KafelekStatystyki = ({ etykieta, wartosc, opis, akcent = 'blue' }) => {
  const klasyAkcentu = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    gray: 'bg-gray-100 text-gray-600',
    red: 'bg-red-50 text-red-600'
  };

  return (
    <div className="panel p-5">
      <div
        className={`mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
          klasyAkcentu[akcent]
        }`}
      >
        {etykieta}
      </div>
      <div className="text-3xl font-bold text-gray-900">{wartosc}</div>
      <p className="mt-2 text-sm leading-6 text-gray-500">{opis}</p>
    </div>
  );
};

export default KafelekStatystyki;
