
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Rocket } from "lucide-react";

import { getServices } from "../services/serviceService";
import { createDeployment } from "../services/deploymentService";

export default function CreateDeployment() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    serviceId: "",
    version: "",
    environment: "",
    releaseNotes: "",
    scheduledAt: "",
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const data = await getServices();
        setServices(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load services."
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  const selectedService = services.find(
    (service) => service._id === form.serviceId
  );

  const availableEnvironments = selectedService?.environments || [];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "serviceId" ? { environment: "" } : {}),
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.serviceId) {
      setError("Please select a service.");
      return;
    }

    if (!form.environment) {
      setError("Please select an environment.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        serviceId: form.serviceId,
        version: form.version.trim(),
        environment: form.environment,
        releaseNotes: form.releaseNotes.trim(),
      };

      if (form.scheduledAt) {
        payload.scheduledAt = new Date(
          form.scheduledAt
        ).toISOString();
      }

      const deployment = await createDeployment(payload);

      navigate(`/deployments/${deployment._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create deployment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      <button
        onClick={() => navigate("/deployments")}
        className="flex items-center gap-2 text-gray-400 hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to Deployments
      </button>

      <div>
        <h1 className="text-2xl font-bold text-white">
          Create Deployment
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Configure a new deployment request.
        </p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {!loadingServices && services.length === 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 text-sm text-yellow-400">
          You need to register a service before creating a deployment.
        </div>
      )}

      {loadingServices ? (
        <div className="text-gray-400 py-10 text-center">
          Loading services...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5"
        >

          {/* Service */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Service *
            </label>

            <select
              name="serviceId"
              value={form.serviceId}
              onChange={handleChange}
              required
              disabled={services.length === 0}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Select a service</option>

              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>

          {/* Version */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Version *
            </label>

            <input
              type="text"
              name="version"
              value={form.version}
              onChange={handleChange}
              placeholder="e.g. 1.0.0"
              maxLength={50}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Environment */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Environment *
            </label>

            <select
              name="environment"
              value={form.environment}
              onChange={handleChange}
              required
              disabled={!selectedService}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">
                {selectedService
                  ? "Select an environment"
                  : "Select a service first"}
              </option>

              {availableEnvironments.map((environment) => (
                <option key={environment} value={environment}>
                  {environment}
                </option>
              ))}
            </select>
          </div>

          {/* Release Notes */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Release Notes
            </label>

            <textarea
              name="releaseNotes"
              value={form.releaseNotes}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              placeholder="Describe the changes included in this release..."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 resize-none"
            />

            <p className="text-xs text-gray-500 mt-1">
              {form.releaseNotes.length}/2000 characters
            </p>
          </div>

          {/* Scheduled Date */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Scheduled Date & Time (Optional)
            </label>

            <input
              type="datetime-local"
              name="scheduledAt"
              value={form.scheduledAt}
              onChange={handleChange}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
            <button
              type="button"
              onClick={() => navigate("/deployments")}
              className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || services.length === 0}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Rocket size={16} />
              {submitting ? "Creating..." : "Create Deployment"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
