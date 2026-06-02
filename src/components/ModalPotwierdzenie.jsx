import { AlertTriangle } from 'lucide-react';

const ModalPotwierdzenie = ({
  isOpen,
  onClose,
  onConfirm,
  tytul,
  opis,
  etykietaPotwierdzenia
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/30 px-4">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{tytul}</h2>
            <p className="mt-1 text-sm text-gray-500">{opis}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn-secondary" onClick={onClose} type="button">
            Anuluj
          </button>
          <button
            className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-red-700"
            onClick={onConfirm}
            type="button"
          >
            {etykietaPotwierdzenia}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalPotwierdzenie;
