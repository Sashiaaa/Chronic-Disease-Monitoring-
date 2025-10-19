import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { VitalsChart } from "./VitalsChart";
import { TreatmentNotes } from "./TreatmentNotes";

interface PatientDetailsModalProps {
  patient: Doc<"patients">;
  onClose: () => void;
}

export function PatientDetailsModal({ patient, onClose }: PatientDetailsModalProps) {
  const [activeTab, setActiveTab] = useState("overview");
  
  const vitals = useQuery(api.vitals.getPatientVitals, { patientId: patient._id });
  const latestVitals = useQuery(api.vitals.getLatestVitals, { patientId: patient._id });
  const vitalsTrends = useQuery(api.analytics.getPatientVitalsTrends, { patientId: patient._id });
  const notes = useQuery(api.treatmentNotes.getPatientNotes, { patientId: patient._id });

  const tabs = [
    { id: "overview", label: "Overview", icon: "📊" },
    { id: "vitals", label: "Vitals History", icon: "💓" },
    { id: "trends", label: "Trends", icon: "📈" },
    { id: "notes", label: "Treatment Notes", icon: "📝" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-r from-teal-400 to-blue-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
                {patient.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">{patient.name}</h2>
                <p className="text-slate-600">
                  {patient.age} years old • {patient.chronicCondition}
                </p>
              </div>
            </div>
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

        {/* Tabs */}
        <div className="border-b border-slate-200">
          <nav className="flex px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-teal-500 text-teal-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    Patient Information
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Email:</span>
                      <span className="text-slate-800">{patient.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Phone:</span>
                      <span className="text-slate-800">{patient.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Gender:</span>
                      <span className="text-slate-800 capitalize">{patient.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Emergency Contact:</span>
                      <span className="text-slate-800">{patient.emergencyContact}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    Latest Vitals
                  </h3>
                  {latestVitals ? (
                    <div className="space-y-3">
                      {latestVitals.bloodPressureSystolic && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Blood Pressure:</span>
                          <span className="text-slate-800">
                            {latestVitals.bloodPressureSystolic}/{latestVitals.bloodPressureDiastolic} mmHg
                          </span>
                        </div>
                      )}
                      {latestVitals.bloodSugar && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Blood Sugar:</span>
                          <span className="text-slate-800">{latestVitals.bloodSugar} mg/dL</span>
                        </div>
                      )}
                      {latestVitals.heartRate && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Heart Rate:</span>
                          <span className="text-slate-800">{latestVitals.heartRate} bpm</span>
                        </div>
                      )}
                      {latestVitals.weight && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Weight:</span>
                          <span className="text-slate-800">{latestVitals.weight} kg</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-600">Last Updated:</span>
                        <span className="text-slate-800">
                          {new Date(latestVitals.recordedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-500">No vitals recorded yet</p>
                  )}
                </div>
              </div>

              {/* Medical History */}
              {patient.medicalHistory && (
                <div className="bg-slate-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    Medical History
                  </h3>
                  <p className="text-slate-700 leading-relaxed">{patient.medicalHistory}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "vitals" && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-slate-800">Vitals History</h3>
              {vitals && vitals.length > 0 ? (
                <div className="space-y-4">
                  {vitals.map((vital) => (
                    <div key={vital._id} className="bg-slate-50 rounded-xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-medium text-slate-800">
                          {new Date(vital.recordedAt).toLocaleDateString()} at{" "}
                          {new Date(vital.recordedAt).toLocaleTimeString()}
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {vital.bloodPressureSystolic && (
                          <div>
                            <p className="text-sm text-slate-600">Blood Pressure</p>
                            <p className="font-medium text-slate-800">
                              {vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic} mmHg
                            </p>
                          </div>
                        )}
                        {vital.bloodSugar && (
                          <div>
                            <p className="text-sm text-slate-600">Blood Sugar</p>
                            <p className="font-medium text-slate-800">{vital.bloodSugar} mg/dL</p>
                          </div>
                        )}
                        {vital.heartRate && (
                          <div>
                            <p className="text-sm text-slate-600">Heart Rate</p>
                            <p className="font-medium text-slate-800">{vital.heartRate} bpm</p>
                          </div>
                        )}
                        {vital.weight && (
                          <div>
                            <p className="text-sm text-slate-600">Weight</p>
                            <p className="font-medium text-slate-800">{vital.weight} kg</p>
                          </div>
                        )}
                      </div>
                      {vital.notes && (
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          <p className="text-sm text-slate-600">Notes:</p>
                          <p className="text-slate-700">{vital.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">No vitals recorded yet</p>
              )}
            </div>
          )}

          {activeTab === "trends" && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-slate-800">Health Trends</h3>
              {vitalsTrends && <VitalsChart data={vitalsTrends} />}
            </div>
          )}

          {activeTab === "notes" && (
            <TreatmentNotes patientId={patient._id} notes={notes} />
          )}
        </div>
      </div>
    </div>
  );
}
