import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const pustyFormularz = {
  slowo: '',
  tlumaczenie: ''
};

const ModalSlowko = ({ isOpen, onClose, onSave }) => {
  const [formularz, setFormularz] = useState(pustyFormularz);

  useEffect(() => {
    if (!isOpen) {
      setFormularz(pustyFormularz);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const aktualizujPole = (pole, wartosc) => {
    setFormularz((poprzedni) => ({ ...poprzedni, [pole]: wartosc }));
  };

  const zapisz = (tryb) => {
    if (!formularz.slowo.trim() || !formularz.tlumaczenie.trim()) return;
    const czyZostac = tryb === 'kolejne';
    onSave(formularz, czyZostac);
    if (czyZostac) {
      setFormularz(pustyFormularz);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/30 px-4">
      <div className="panel w-full max-w-lg p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Dodaj słówko</h2>
            <p className="mt-2 text-sm text-gray-500">
              Uzupełnij parę słówko - tłumaczenie i od razu dorzucaj kolejne.
            </p>
          </div>
          <button className="btn-ghost" onClick={onClose} type="button">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-gray-900">Słówko</span>
            <input
              className="input-base"
              onChange={(event) => aktualizujPole('slowo', event.target.value)}
              placeholder="Np. benchmark"
              value={formularz.slowo}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-gray-900">Tłumaczenie</span>
            <input
              className="input-base"
              onChange={(event) => aktualizujPole('tlumaczenie', event.target.value)}
              placeholder="Np. punkt odniesienia"
              value={formularz.tlumaczenie}
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button className="btn-secondary" onClick={onClose} type="button">
            Anuluj
          </button>
          <button className="btn-secondary" onClick={() => zapisz('kolejne')} type="button">
            Zapisz i dodaj kolejne
          </button>
          <button className="btn-primary" onClick={() => zapisz('zamknij')} type="button">
            Zapisz słówko
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalSlowko;
