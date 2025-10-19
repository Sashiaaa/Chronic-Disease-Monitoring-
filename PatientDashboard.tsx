import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { SignOutButton } from "../SignOutButton";
import { VitalsRecordModal } from "./VitalsRecordModal";
import { toast } from "sonner";

interface PatientDashboardProps {
  patient: Doc<"patients">;
}

export function PatientDashboard({ patient }: PatientDashboardProps) {
  const [showVitalsModal, setShowVitalsModal] = useState(false);
  
  const latestVitals = useQuery(api.vitals.getLatestVitals, { patientId: patient._id });
  const recentVitals = useQuery(api.vitals.getPatientVitals, { 
    patientId: patient._id, 
    limit: 10 
  });
  const doctor = useQuery(api.doctors.getDoctorById, { doctorId: patient.assignedDoctorId });
  const vitalsTrends = useQuery(api.analytics.getPatientVitalsTrends, { 
    patientId: patient._id,
    days: 30 
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-800">Patient Portal</h1>
                <p className="text-sm text-slate-600">Welcome, {patient.name}</p>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 mb-8">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-r from-teal-400 to-blue-500 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
              {patient.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">{patient.name}</h2>
              <div className="flex items-center gap-4 text-slate-600">
                <span>{patient.age} years old</span>
                <span>•</span>
                <span className="capitalize">{patient.gender}</span>
                <span>•</span>
                <span>{patient.chronicCondition}</span>
              </div>
              {doctor && (
                <p className="text-slate-600 mt-2">
                  Assigned Doctor: <span className="font-medium">Dr. {doctor.name}</span> ({doctor.specialization})
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => setShowVitalsModal(true)}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center group-hover:bg-teal-200 transition-colors">
                <span className="text-2xl">📊</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Record Vitals</h3>
                <p className="text-sm text-slate-600">Log your daily measurements</p>
              </div>
            </div>
          </button>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📞</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Emergency Contact</h3>
                <p className="text-sm text-slate-600">{patient.emergencyContact}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📧</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Contact Info</h3>
                <p className="text-sm text-slate-600">{patient.email}</p>
                <p className="text-sm text-slate-600">{patient.phone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Vitals & Recent History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Latest Vitals */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-slate-800 mb-6">Latest Vitals</h3>
            {latestVitals ? (
              <div className="space-y-4">
                {latestVitals.bloodPressureSystolic && (
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">BP</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Blood Pressure</p>
                        <p className="text-sm text-slate-600">
                          {new Date(latestVitals.recordedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-800">
                        {latestVitals.bloodPressureSystolic}/{latestVitals.bloodPressureDiastolic}
                      </p>
                      <p className="text-sm text-slate-600">mmHg</p>
                    </div>
                  </div>
                )}

                {latestVitals.bloodSugar && (
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">BS</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Blood Sugar</p>
                        <p className="text-sm text-slate-600">
                          {new Date(latestVitals.recordedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-800">{latestVitals.bloodSugar}</p>
                      <p className="text-sm text-slate-600">mg/dL</p>
                    </div>
                  </div>
                )}

                {latestVitals.heartRate && (
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">HR</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Heart Rate</p>
                        <p className="text-sm text-slate-600">
                          {new Date(latestVitals.recordedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-800">{latestVitals.heartRate}</p>
                      <p className="text-sm text-slate-600">bpm</p>
                    </div>
                  </div>
                )}

                {latestVitals.weight && (
                  <div className="flex items-center justify-between p-4 bg-purple-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                        <span className="text-white text-sm">W</span>
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">Weight</p>
                        <p className="text-sm text-slate-600">
                          {new Date(latestVitals.recordedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-slate-800">{latestVitals.weight}</p>
                      <p className="text-sm text-slate-600">kg</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <h4 className="text-lg font-medium text-slate-800 mb-2">No vitals recorded</h4>
                <p className="text-slate-600 mb-4">Start tracking your health by recording your first vitals</p>
                <button
                  onClick={() => setShowVitalsModal(true)}
                  className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Record Vitals
                </button>
              </div>
            )}
          </div>

          {/* Recent History */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-xl font-semibold text-slate-800 mb-6">Recent History</h3>
            {recentVitals && recentVitals.length > 0 ? (
              <div className="space-y-3">
                {recentVitals.slice(0, 5).map((vital) => (
                  <div key={vital._id} className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-slate-800">
                        {new Date(vital.recordedAt).toLocaleDateString()}
                      </span>
                      <span className="text-sm text-slate-500">
                        {new Date(vital.recordedAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {vital.bloodPressureSystolic && (
                        <div>
                          <span className="text-slate-600">BP: </span>
                          <span className="text-slate-800">
                            {vital.bloodPressureSystolic}/{vital.bloodPressureDiastolic}
                          </span>
                        </div>
                      )}
                      {vital.bloodSugar && (
                        <div>
                          <span className="text-slate-600">BS: </span>
                          <span className="text-slate-800">{vital.bloodSugar}</span>
                        </div>
                      )}
                      {vital.heartRate && (
                        <div>
                          <span className="text-slate-600">HR: </span>
                          <span className="text-slate-800">{vital.heartRate}</span>
                        </div>
                      )}
                      {vital.weight && (
                        <div>
                          <span className="text-slate-600">Weight: </span>
                          <span className="text-slate-800">{vital.weight}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-500">No history available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Vitals Recording Modal */}
      {showVitalsModal && (
        <VitalsRecordModal
          patientId={patient._id}
          onClose={() => setShowVitalsModal(false)}
        />
      )}
    </div>
  );
}
