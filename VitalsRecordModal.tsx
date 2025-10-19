import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface VitalsRecordModalProps {
  patientId: Id<"patients">;
  onClose: () => void;
}

export function VitalsRecordModal({ patientId, onClose }: VitalsRecordModalProps) {
  const [formData, setFormData] = useState({
    bloodPressureSystolic: "",
    bloodPressureDiastolic: "",
    bloodSugar: "",
    weight: "",
    heartRate: "",
    temperature: "",
    notes: "",
  });

  const recordVitals = useMutation(api.vitals.recordVitals);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await recordVitals({
        patientId,
        bloodPressureSystolic: formData.bloodPressureSystolic ? parseFloat(formData.bloodPressureSystolic) : undefined,
        bloodPressureDiastolic: formData.bloodPressureDiastolic ? parseFloat(formData.bloodPressureDiastolic) : undefined,
        bloodSugar: formData.bloodSugar ? parseFloat(formData.bloodSugar) : undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        heartRate: formData.heartRate ? parseFloat(formData.heartRate) : undefined,
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        notes: formData.notes || undefined,
      });
      
      toast.success("Vitals recorded successfully");
      onClose();
    } catch (error) {
      toast.error("Failed to record vitals");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-800">Record Vitals</h2>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Blood Pressure (Systolic)
              </label>
              <input
                type="number"
                min="50"
                max="300"
                value={formData.bloodPressureSystolic}
                onChange={(e) => setFormData({ ...formData, bloodPressureSystolic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="120"
              />
              <p className="text-xs text-slate-500 mt-1">mmHg</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Blood Pressure (Diastolic)
              </label>
              <input
                type="number"
                min="30"
                max="200"
                value={formData.bloodPressureDiastolic}
                onChange={(e) => setFormData({ ...formData, bloodPressureDiastolic: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="80"
              />
              <p className="text-xs text-slate-500 mt-1">mmHg</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Blood Sugar
              </label>
              <input
                type="number"
                min="20"
                max="600"
                value={formData.bloodSugar}
                onChange={(e) => setFormData({ ...formData, bloodSugar: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="100"
              />
              <p className="text-xs text-slate-500 mt-1">mg/dL</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Weight
              </label>
              <input
                type="number"
                min="20"
                max="300"
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="70.5"
              />
              <p className="text-xs text-slate-500 mt-1">kg</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Heart Rate
              </label>
              <input
                type="number"
                min="30"
                max="220"
                value={formData.heartRate}
                onChange={(e) => setFormData({ ...formData, heartRate: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="72"
              />
              <p className="text-xs text-slate-500 mt-1">bpm</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Temperature
              </label>
              <input
                type="number"
                min="30"
                max="45"
                step="0.1"
                value={formData.temperature}
                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
                placeholder="36.5"
              />
              <p className="text-xs text-slate-500 mt-1">°C</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none resize-none"
              placeholder="Any additional notes about your health today..."
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
            >
              Record Vitals
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
