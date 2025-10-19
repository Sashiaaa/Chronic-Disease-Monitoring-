import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc, Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface TreatmentNotesProps {
  patientId: Id<"patients">;
  notes?: Array<Doc<"treatmentNotes"> & { doctorName: string }>;
}

export function TreatmentNotes({ patientId, notes }: TreatmentNotesProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    note: "",
    category: "general" as "diagnosis" | "treatment" | "medication" | "followup" | "general",
  });

  const currentDoctor = useQuery(api.doctors.getCurrentDoctor);
  const addNote = useMutation(api.treatmentNotes.addTreatmentNote);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentDoctor) {
      toast.error("You must be logged in as a doctor to add notes");
      return;
    }

    try {
      await addNote({
        patientId,
        doctorId: currentDoctor._id,
        note: formData.note,
        category: formData.category,
      });
      
      setFormData({ note: "", category: "general" });
      setShowAddForm(false);
      toast.success("Treatment note added successfully");
    } catch (error) {
      toast.error("Failed to add treatment note");
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      diagnosis: "bg-red-100 text-red-800",
      treatment: "bg-blue-100 text-blue-800",
      medication: "bg-green-100 text-green-800",
      followup: "bg-yellow-100 text-yellow-800",
      general: "bg-gray-100 text-gray-800",
    };
    return colors[category] || colors.general;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-slate-800">Treatment Notes</h3>
        {currentDoctor && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Note
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-slate-50 rounded-xl p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none"
              >
                <option value="general">General</option>
                <option value="diagnosis">Diagnosis</option>
                <option value="treatment">Treatment</option>
                <option value="medication">Medication</option>
                <option value="followup">Follow-up</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Note
              </label>
              <textarea
                required
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none resize-none"
                placeholder="Enter treatment note..."
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              >
                Add Note
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {notes && notes.length > 0 ? (
          notes.map((note) => (
            <div key={note._id} className="bg-white rounded-xl p-6 border border-slate-200">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(note.category)}`}>
                    {note.category}
                  </span>
                  <span className="text-sm text-slate-600">
                    by Dr. {note.doctorName}
                  </span>
                </div>
                <span className="text-sm text-slate-500">
                  {new Date(note._creationTime).toLocaleDateString()}
                </span>
              </div>
              <p className="text-slate-700 leading-relaxed">{note.note}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-slate-500">No treatment notes yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
