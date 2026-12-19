
import { useEffect, useState } from "react";
import {
  Plus,
  Server,
  Pencil,
  Trash2,
  ExternalLink,
  RefreshCw,
  X,
} from "lucide-react";

import ServiceForm from "../components/ServiceForm";

import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../services/serviceService";

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-800 bg-[#111114] p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            aria-label="Close modal"
          >
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const fetchServices = async () => {
    try {
      setError("");
      const data = await getServices();
      setServices(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const openCreateModal = () => {
    setEditingService(null);
    setModalOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    setSaving(true);

    try {
      if (editingService) {
        await updateService(editingService._id, formData);
      } else {
        await createService(formData);
      }

      setModalOpen(false);
      setEditingService(null);
      await fetchServices();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.name}"?`
    );

    if (!confirmed) return;

    try {
      await deleteService(service._id);
      await fetchServices();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete service."
      );
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">
            Services
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Manage your registered applications and environments.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
        >
          <Plus className="size-4" />
          Add Service
        </button>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
          <button onClick={fetchServices} aria-label="Retry">
            <RefreshCw className="size-4" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-400">
          Loading services...
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-[#111114] px-6 py-16 text-center">
          <Server className="mx-auto size-10 text-slate-500" />
          <h3 className="mt-4 font-semibold text-white">
            No services registered
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Register your first service to start managing deployments.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500"
          >
            Add your first service
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <div
              key={service._id}
              className="rounded-xl border border-slate-800 bg-[#111114] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
                  <Server className="size-5" />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openEditModal(service)}
                    title="Edit service"
                    className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white"
                  >
                    <Pencil className="size-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(service)}
                    title="Delete service"
                    className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 font-semibold text-white">
                {service.name}
              </h3>

              <p className="mt-2 min-h-10 text-sm text-slate-400">
                {service.description || "No description provided."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(service.environments || []).map((environment) => (
                  <span
                    key={environment}
                    className="rounded-full border border-slate-700 bg-slate-800/50 px-2.5 py-1 text-xs capitalize text-slate-300"
                  >
                    {environment}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                <p className="text-xs text-slate-500">
                  Owner: {service.owner?.name || "Unknown"}
                </p>

                {service.repositoryUrl && (
                  <a
                    href={service.repositoryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                  >
                    Repository
                    <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editingService ? "Edit Service" : "Register New Service"}
          onClose={() => {
            if (!saving) {
              setModalOpen(false);
              setEditingService(null);
            }
          }}
        >
          <ServiceForm
            initialData={editingService}
            onSubmit={handleSubmit}
            onCancel={() => setModalOpen(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}
