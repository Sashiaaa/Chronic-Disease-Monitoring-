import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface AlertsViewProps {
  doctor: Doc<"doctors"> | null;
}

export function AlertsView({ doctor }: AlertsViewProps) {
  const alerts = useQuery(
    api.alerts.getDoctorAlerts,
    doctor ? { doctorId: doctor._id } : "skip"
  );
  const allAlerts = useQuery(api.alerts.getAllAlerts);
  const markAsRead = useMutation(api.alerts.markAlertAsRead);

  const handleMarkAsRead = async (alertId: string) => {
    try {
      await markAsRead({ alertId: alertId as any });
      toast.success("Alert marked as read");
    } catch (error) {
      toast.error("Failed to mark alert as read");
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      critical: "border-red-500 bg-red-50 text-red-800",
      high: "border-orange-500 bg-orange-50 text-orange-800",
      medium: "border-yellow-500 bg-yellow-50 text-yellow-800",
      low: "border-blue-500 bg-blue-50 text-blue-800",
    };
    return colors[severity] || colors.low;
  };

  const getSeverityBadgeColor = (severity: string) => {
    const colors: Record<string, string> = {
      critical: "bg-red-100 text-red-800",
      high: "bg-orange-100 text-orange-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-blue-100 text-blue-800",
    };
    return colors[severity] || colors.low;
  };

  const displayAlerts = doctor ? alerts : allAlerts;

  if (!displayAlerts) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  const criticalAlerts = displayAlerts.filter(alert => alert.severity === "critical");
  const highAlerts = displayAlerts.filter(alert => alert.severity === "high");
  const unreadAlerts = displayAlerts.filter(alert => !alert.isRead);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Alert Management
        </h1>
        <p className="text-slate-600">
          Monitor and manage patient health alerts and notifications
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">🚨</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{criticalAlerts.length}</p>
              <p className="text-slate-600">Critical Alerts</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">⚠️</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{highAlerts.length}</p>
              <p className="text-slate-600">High Priority</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📬</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{unreadAlerts.length}</p>
              <p className="text-slate-600">Unread</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <span className="text-2xl">📊</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{displayAlerts.length}</p>
              <p className="text-slate-600">Total Alerts</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-800">
            {doctor ? "Your Alerts" : "All Alerts"}
          </h2>
        </div>
        
        <div className="p-6">
          {displayAlerts.length > 0 ? (
            <div className="space-y-4">
              {displayAlerts.map((alert) => (
                <div
                  key={alert._id}
                  className={`p-6 rounded-xl border-l-4 ${getSeverityColor(alert.severity)} ${
                    !alert.isRead ? "ring-2 ring-blue-200" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-slate-800">
                          {alert.patientName}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityBadgeColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        {!alert.isRead && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                            New
                          </span>
                        )}
                      </div>
                      
                      <p className="text-slate-700 mb-3">{alert.message}</p>
                      
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span>Value: {alert.value}</span>
                        <span>Threshold: {alert.threshold}</span>
                        <span>Type: {alert.type.replace('_', ' ')}</span>
                        {!doctor && 'doctorName' in alert && (
                          <span>Doctor: Dr. {(alert as any).doctorName}</span>
                        )}
                      </div>
                      
                      <div className="mt-2 text-xs text-slate-500">
                        {new Date(alert._creationTime).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 ml-4">
                      {!alert.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(alert._id)}
                          className="px-3 py-1 bg-teal-100 text-teal-700 rounded-lg text-sm font-medium hover:bg-teal-200 transition-colors"
                        >
                          Mark as Read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📭</span>
              </div>
              <h3 className="text-lg font-medium text-slate-800 mb-2">No alerts</h3>
              <p className="text-slate-600">All patients are within normal ranges</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
