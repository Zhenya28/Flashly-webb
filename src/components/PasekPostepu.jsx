const PasekPostepu = ({ procent, podpis }) => (
  <div className="space-y-2">
    {podpis ? (
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-gray-500">{podpis}</span>
        <span className="font-semibold text-gray-900">{procent}%</span>
      </div>
    ) : null}

    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
      <div
        className="h-full rounded-full bg-blue-600 transition-all duration-300"
        style={{ width: `${procent}%` }}
      />
    </div>
  </div>
);

export default PasekPostepu;
