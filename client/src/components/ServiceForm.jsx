
import { useEffect, useState } from "react";

const environmentsList = [
  "development",
  "staging",
  "production",
];

const initialForm = {
  name: "",
  description: "",
  repositoryUrl: "",
  environments: ["development"],
};

export default function ServiceForm({
  initialData,
  onSubmit,
  onCancel,
  loading,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || "",
        description: initialData.description || "",
        repositoryUrl: initialData.repositoryUrl || "",
        environments: initialData.environments || ["development"],
      });
    } else {
      setForm(initialForm);
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleEnvironmentChange = (environment) => {
    setForm((current) => {
      const exists = current.environments.includes(environment);

      return {
        ...current,
        environments: exists
          ? current.environments.filter((item) => item !== environment)
          : [...current.environments, environment],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.environments.length === 0) {
      setError("Select at least one environment.");
      return;
    }

    try {
      await onSubmit(form);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save service."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm text-slate-300">
          Service Name *
        </label>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          minLength={2}
          maxLength={100}
          placeholder="e.g. Payment API"
          className="w-full rounded-lg border border-slate-700 bg-[#09090b] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-slate-300">
          Description
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          maxLength={500}
          rows={3}
          placeholder="What does this service do?"
          className="w-full resize-none rounded-lg border border-slate-700 bg-[#09090b] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm text-slate-300">
          Repository URL
        </label>
        <input
          type="url"
          name="repositoryUrl"
          value={form.repositoryUrl}
          onChange={handleChange}
          placeholder="https://github.com/organization/repository"
          className="w-full rounded-lg border border-slate-700 bg-[#09090b] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500"
        />
      </div>

      <div>
        <label className="mb-3 block text-sm text-slate-300">
          Environments *
        </label>

        <div className="flex flex-wrap gap-3">
          {environmentsList.map((environment) => (
            <label
              key={environment}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300"
            >
              <input
                type="checkbox"
                checked={form.environments.includes(environment)}
                onChange={() => handleEnvironmentChange(environment)}
                className="accent-violet-500"
              />
              <span className="capitalize">{environment}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : initialData
              ? "Save Changes"
              : "Create Service"}
        </button>
      </div>
    </form>
  );
}
