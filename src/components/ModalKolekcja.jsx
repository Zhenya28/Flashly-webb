import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { JEZYKI } from '../utils/domena';

const ModalKolekcja = ({ isOpen, onClose, onSave }) => {
  const [nazwa, setNazwa] = useState('');
  const [jezyk, setJezyk] = useState(JEZYKI[0].jezyk);

  useEffect(() => {
    if (!isOpen) {
      setNazwa('');
      setJezyk(JEZYKI[0].jezyk);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const zapisz = (event) => {
    event.preventDefault();
    const wybranyJezyk = JEZYKI.find((opcja) => opcja.jezyk === jezyk);

    if (!nazwa.trim() || !wybranyJezyk) return;
    onSave({ nazwa, jezyk: wybranyJezyk.jezyk, emoji: wybranyJezyk.emoji });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/30 px-4">
      <form className="panel w-full max-w-lg p-6" onSubmit={zapisz}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Nowa kolekcja</h2>
            <p className="mt-2 text-sm text-gray-500">
              Nadaj nazwę i wybierz język, od którego zaczynamy.
            </p>
          </div>
          <button className="btn-ghost" onClick={onClose} type="button">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-gray-900">Nazwa kolekcji</span>
            <input
              className="input-base"
              onChange={(event) => setNazwa(event.target.value)}
              placeholder="Np. Podróż do Barcelony"
              value={nazwa}
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-gray-900">Język</span>
            <select
              className="input-base appearance-none"
              onChange={(event) => setJezyk(event.target.value)}
              value={jezyk}
            >
              {JEZYKI.map((opcja) => (
                <option key={opcja.jezyk} value={opcja.jezyk}>
                  {opcja.jezyk} {opcja.emoji}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn-secondary" onClick={onClose} type="button">
            Anuluj
          </button>
          <button className="btn-primary" type="submit">
            Utwórz kolekcję
          </button>
        </div>
      </form>
    </div>
  );
};

export default ModalKolekcja;
