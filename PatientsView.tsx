import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { PatientModal } from "./PatientModal";
import { PatientDetailsModal } from "./PatientDetailsModal";

interface PatientsViewProps {
  doctor: Doc<"doctors"> | null;
}

export function PatientsView({ doctor }: PatientsViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Doc<"patients"> | null>(null);
  
  const patients = useQuery(api.patients.getAllPatients);
  const doctors = useQuery(api.doctors.getAllDoctors);

  if (!patients || !doctors) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  const getConditionColor = (condition: string) => {
    const colors: Record<string, string> = {
      diabetes: "bg-blue-100 text-blue-800",
      hypertension: "bg-red-100 text-red-800",
      "heart disease": "bg-purple-100 text-purple-800",
      asthma: "bg-green-100 text-green-800",
      default: "bg-gray-100 text-gray-800",
    };
    return colors[condition.toLowerCase()] || colors.default;
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Patient Management
          </h1>
          <p className="text-slate-600">
            Manage patient records and chronic disease monitoring
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Patient
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">👥</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{patients.length}</p>
              <p className="text-slate-600">Total Patients</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🩺</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">
                {patients.filter(p => p.chronicCondition.toLowerCase().includes('diabetes')).length}
              </p>
              <p className="text-slate-600">Diabetes Cases</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">💓</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">
                {patients.filter(p => p.chronicCondition.toLowerCase().includes('hypertension')).length}
              </p>
              <p className="text-slate-600">Hypertension Cases</p>
            </div>
          </div>
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">All Patients</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-4 font-medium text-slate-600">Patient</th>
                <th className="text-left p-4 font-medium text-slate-600">Age</th>
                <th className="text-left p-4 font-medium text-slate-600">Condition</th>
                <th className="text-left p-4 font-medium text-slate-600">Assigned Doctor</th>
                <th className="text-left p-4 font-medium text-slate-600">Contact</th>
                <th className="text-left p-4 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient._id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-teal-400 to-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                        {patient.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{patient.name}</p>
                        <p className="text-sm text-slate-500 capitalize">{patient.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">{patient.age}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getConditionColor(patient.chronicCondition)}`}>
                      {patient.chronicCondition}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{patient.doctorName}</td>
                  <td className="p-4">
                    <div className="text-sm">
                      <p className="text-slate-800">{patient.phone}</p>
                      <p className="text-slate-500">{patient.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => setSelectedPatient(patient)}
                      className="text-teal-600 hover:text-teal-700 font-medium text-sm"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <PatientModal
          doctors={doctors}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {selectedPatient && (
        <PatientDetailsModal
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </div>
  );
}
