import { useState } from "react";

function buildInitialValues(fields) {
  return fields.reduce((accumulator, field) => {
    accumulator[field.name] = field.initialValue || "";
    return accumulator;
  }, {});
}

export default function AuthForm({ title, subtitle, submitLabel, onSubmit, footer, fields }) {
  const resolvedFields =
    fields || [
      { name: "email", label: "Email", type: "email", placeholder: "name@example.com", required: true },
      { name: "password", label: "Password", type: "password", placeholder: "Enter your password", required: true },
    ];
  const [form, setForm] = useState(() => buildInitialValues(resolvedFields));
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await onSubmit(form);
    } catch (submitError) {
      setError(submitError?.response?.data?.message || "Something went wrong.");
    }
  }

  return (
    <div className="card-surface mx-auto max-w-md p-8">
      <p className="text-xs uppercase tracking-[0.35em] text-accent">Quoran</p>
      <h1 className="mt-4 text-3xl font-semibold text-white">{title}</h1>
      <p className="mt-2 text-sm text-muted">{subtitle}</p>

      <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
        {resolvedFields.map((field) => (
          <div key={field.name}>
            <label className="mb-2 block text-sm text-muted">{field.label}</label>
            <input
              type={field.type || "text"}
              value={form[field.name] || ""}
              onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
              className="w-full rounded-xl border border-stroke bg-night px-4 py-3 text-white"
              placeholder={field.placeholder || ""}
              required={field.required !== false}
              autoComplete={field.autoComplete}
            />
          </div>
        ))}

        {error && <p className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</p>}

        <button
          type="submit"
          className="w-full rounded-xl bg-accent px-4 py-3 font-medium text-slate-950 transition hover:opacity-90"
        >
          {submitLabel}
        </button>
      </form>

      <div className="mt-6 text-sm text-muted">{footer}</div>
    </div>
  );
}
