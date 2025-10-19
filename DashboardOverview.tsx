import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";

interface DashboardOverviewProps {
  doctor: Doc<"doctors"> | null;
}

export function DashboardOverview({ doctor }: DashboardOverviewProps) {
  const stats = useQuery(api.analytics.getDashboardStats);
  const recentAlerts = useQuery(
    api.alerts.getDoctorAlerts,
    doctor ? { doctorId: doctor._id } : "skip"
  );

  if (!stats) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: "👥",
      color: "from-blue-500 to-blue-600",
      change: "+12%",
    },
    {
      title: "Active Doctors",
      value: stats.totalDoctors,
      icon: "👨‍⚕️",
      color: "from-teal-500 to-teal-600",
      change: "+5%",
    },
    {
      title: "Unread Alerts",
      value: stats.unreadAlerts,
      icon: "🚨",
      color: "from-red-500 to-red-600",
      change: stats.unreadAlerts > 0 ? "Attention needed" : "All clear",
    },
    {
      title: "Critical Cases",
      value: stats.criticalAlerts,
      icon: "⚠️",
      color: "from-orange-500 to-orange-600",
      change: stats.criticalAlerts > 0 ? "Immediate action" : "Stable",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Healthcare Dashboard
        </h1>
        <p className="text-slate-600">
          Monitor patient health and manage chronic disease care
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center text-white text-xl`}>
                {stat.icon}
              </div>
              <span className="text-sm text-slate-500">{stat.change}</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-1">
              {stat.value}
            </h3>
            <p className="text-slate-600 text-sm">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Alerts */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            Recent Alerts
          </h2>
          <div className="space-y-4">
            {recentAlerts?.slice(0, 5).map((alert) => (
              <div
                key={alert._id}
                className={`p-4 rounded-xl border-l-4 ${
                  alert.severity === "critical"
                    ? "border-red-500 bg-red-50"
                    : alert.severity === "high"
                    ? "border-orange-500 bg-orange-50"
                    : "border-yellow-500 bg-yellow-50"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-slate-800">
                      {alert.patientName}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">
                      {alert.message}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      alert.severity === "critical"
                        ? "bg-red-100 text-red-800"
                        : alert.severity === "high"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>
              </div>
            )) || (
              <p className="text-slate-500 text-center py-8">
                No recent alerts
              </p>
            )}
          </div>
        </div>

        {/* Health Metrics */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-4">
            Average Health Metrics
          </h2>
          <div className="space-y-6">
            {stats.averageBloodPressure && (
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">BP</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">Blood Pressure</p>
                    <p className="text-sm text-slate-600">Average (7 days)</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-slate-800">
                    {stats.averageBloodPressure.systolic}/
                    {stats.averageBloodPressure.diastolic}
                  </p>
                  <p className="text-sm text-slate-600">mmHg</p>
                </div>
              </div>
            )}

            {stats.averageBloodSugar && (
              <div className="flex items-center justify-between p-4 bg-teal-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-teal-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">BS</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">Blood Sugar</p>
                    <p className="text-sm text-slate-600">Average (7 days)</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-slate-800">
                    {stats.averageBloodSugar}
                  </p>
                  <p className="text-sm text-slate-600">mg/dL</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">📊</span>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Recent Records</p>
                  <p className="text-sm text-slate-600">Last 7 days</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-slate-800">
                  {stats.recentVitalsCount}
                </p>
                <p className="text-sm text-slate-600">entries</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
