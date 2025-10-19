import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Dashboard } from "./components/Dashboard";
import { PatientDashboard } from "./components/PatientDashboard";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Authenticated>
        <MainApp />
      </Authenticated>
      <Unauthenticated>
        <LoginPage />
      </Unauthenticated>
      <Toaster position="top-right" />
    </div>
  );
}

function MainApp() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const currentDoctor = useQuery(api.doctors.getCurrentDoctor);
  const currentPatient = useQuery(api.patients.getCurrentPatient);

  if (loggedInUser === undefined || currentDoctor === undefined || currentPatient === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Show patient dashboard if user is linked to a patient
  if (currentPatient) {
    return <PatientDashboard patient={currentPatient} />;
  }

  // Show main dashboard for doctors/admin
  return <Dashboard doctor={currentDoctor} />;
}

function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              Healthcare Monitoring System
            </h1>
            <p className="text-slate-600">
              Chronic Disease Monitoring & Hospital Support
            </p>
          </div>
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
