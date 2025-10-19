import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function ReportsView() {
  const stats = useQuery(api.analytics.getDashboardStats);
  const patients = useQuery(api.patients.getAllPatients);
  const alerts = useQuery(api.alerts.getAllAlerts);

  if (!stats || !patients || !alerts) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  // Calculate additional metrics
  const criticalPatients = alerts
    .filter(alert => alert.severity === "critical")
    .reduce((acc, alert) => {
      if (!acc.includes(alert.patientId)) {
        acc.push(alert.patientId);
      }
      return acc;
    }, [] as string[]);

  const conditionStats = patients.reduce((acc, patient) => {
    const condition = patient.chronicCondition.toLowerCase();
    acc[condition] = (acc[condition] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const ageGroups = patients.reduce((acc, patient) => {
    const age = patient.age;
    let group = "";
    if (age < 30) group = "Under 30";
    else if (age < 50) group = "30-49";
    else if (age < 70) group = "50-69";
    else group = "70+";
    
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Healthcare Reports
        </h1>
        <p className="text-slate-600">
          Comprehensive analytics and insights for healthcare management
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">👥</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.totalPatients}</p>
              <p className="text-slate-600">Total Patients</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🚨</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{criticalPatients.length}</p>
              <p className="text-slate-600">Critical Cases</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📊</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.recentVitalsCount}</p>
              <p className="text-slate-600">Recent Vitals</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">👨‍⚕️</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.totalDoctors}</p>
              <p className="text-slate-600">Active Doctors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chronic Conditions Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Chronic Conditions Distribution
          </h2>
          <div className="space-y-4">
            {Object.entries(conditionStats).map(([condition, count]) => {
              const percentage = (count / patients.length) * 100;
              return (
                <div key={condition} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 capitalize">{condition}</span>
                    <span className="text-slate-600">{count} patients ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Age Demographics */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Age Demographics
          </h2>
          <div className="space-y-4">
            {Object.entries(ageGroups).map(([group, count]) => {
              const percentage = (count / patients.length) * 100;
              return (
                <div key={group} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700">{group}</span>
                    <span className="text-slate-600">{count} patients ({percentage.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Health Metrics Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Average Health Metrics
          </h2>
          <div className="space-y-6">
            {stats.averageBloodPressure && (
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
                <div>
                  <p className="font-medium text-slate-800">Blood Pressure</p>
                  <p className="text-sm text-slate-600">7-day average</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-slate-800">
                    {stats.averageBloodPressure.systolic}/{stats.averageBloodPressure.diastolic}
                  </p>
                  <p className="text-sm text-slate-600">mmHg</p>
                </div>
              </div>
            )}

            {stats.averageBloodSugar && (
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                <div>
                  <p className="font-medium text-slate-800">Blood Sugar</p>
                  <p className="text-sm text-slate-600">7-day average</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-slate-800">
                    {stats.averageBloodSugar}
                  </p>
                  <p className="text-sm text-slate-600">mg/dL</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Alert Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">
            Alert Summary
          </h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">🚨</span>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Critical Alerts</p>
                  <p className="text-sm text-slate-600">Immediate attention required</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-800">{stats.criticalAlerts}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">📬</span>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Unread Alerts</p>
                  <p className="text-sm text-slate-600">Pending review</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-800">{stats.unreadAlerts}</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm">✅</span>
                </div>
                <div>
                  <p className="font-medium text-slate-800">Total Alerts</p>
                  <p className="text-sm text-slate-600">All time</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-slate-800">{stats.totalAlerts}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
