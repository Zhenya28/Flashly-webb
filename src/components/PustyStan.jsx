const PustyStan = ({ tytul, opis, akcja, bezRamki = false }) => (
  <div
    className={`mx-auto flex min-h-72 w-full max-w-xl flex-col items-center justify-center gap-4 px-6 py-10 text-center ${
      bezRamki ? '' : 'panel'
    }`}
  >
    <div className="space-y-2">
      <h2 className="text-2xl font-bold text-gray-900">{tytul}</h2>
      <p className="max-w-md text-sm leading-6 text-gray-500">{opis}</p>
    </div>
    {akcja}
  </div>
);

export default PustyStan;
