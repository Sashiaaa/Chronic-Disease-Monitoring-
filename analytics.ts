import { query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const [patients, doctors, alerts, vitals] = await Promise.all([
      ctx.db.query("patients").collect(),
      ctx.db.query("doctors").collect(),
      ctx.db.query("alerts").collect(),
      ctx.db.query("vitals").collect(),
    ]);

    const unreadAlerts = alerts.filter(alert => !alert.isRead);
    const criticalAlerts = alerts.filter(alert => alert.severity === "critical");

    // Calculate average vitals from recent records
    const recentVitals = vitals
      .filter(vital => vital.recordedAt > Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
      .slice(0, 100);

    const avgBP = recentVitals
      .filter(v => v.bloodPressureSystolic && v.bloodPressureDiastolic)
      .reduce((acc, v) => ({
        systolic: acc.systolic + (v.bloodPressureSystolic || 0),
        diastolic: acc.diastolic + (v.bloodPressureDiastolic || 0),
        count: acc.count + 1
      }), { systolic: 0, diastolic: 0, count: 0 });

    const avgBloodSugar = recentVitals
      .filter(v => v.bloodSugar)
      .reduce((acc, v) => acc + (v.bloodSugar || 0), 0) / 
      recentVitals.filter(v => v.bloodSugar).length || 0;

    return {
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      totalAlerts: alerts.length,
      unreadAlerts: unreadAlerts.length,
      criticalAlerts: criticalAlerts.length,
      averageBloodPressure: avgBP.count > 0 ? {
        systolic: Math.round(avgBP.systolic / avgBP.count),
        diastolic: Math.round(avgBP.diastolic / avgBP.count),
      } : null,
      averageBloodSugar: Math.round(avgBloodSugar) || null,
      recentVitalsCount: recentVitals.length,
    };
  },
});

export const getPatientVitalsTrends = query({
  args: { 
    patientId: v.id("patients"),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const days = args.days || 30;
    const startDate = Date.now() - (days * 24 * 60 * 60 * 1000);

    const vitals = await ctx.db
      .query("vitals")
      .withIndex("by_patient_and_date", (q) => 
        q.eq("patientId", args.patientId).gt("recordedAt", startDate)
      )
      .order("asc")
      .collect();

    return vitals.map(vital => ({
      date: new Date(vital.recordedAt).toISOString().split('T')[0],
      bloodPressureSystolic: vital.bloodPressureSystolic,
      bloodPressureDiastolic: vital.bloodPressureDiastolic,
      bloodSugar: vital.bloodSugar,
      weight: vital.weight,
      heartRate: vital.heartRate,
      temperature: vital.temperature,
    }));
  },
});
