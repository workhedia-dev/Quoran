export default function StatCard({ label, value, helper }) {
  return (
    <div className="card-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-accent">{helper}</p>
    </div>
  );
}
