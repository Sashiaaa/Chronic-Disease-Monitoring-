import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getDoctorAlerts = query({
  args: { doctorId: v.id("doctors") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const alerts = await ctx.db
      .query("alerts")
      .withIndex("by_doctor", (q) => q.eq("doctorId", args.doctorId))
      .order("desc")
      .take(50);

    // Get patient info for each alert
    const alertsWithPatients = await Promise.all(
      alerts.map(async (alert) => {
        const patient = await ctx.db.get(alert.patientId);
        return {
          ...alert,
          patientName: patient?.name || "Unknown",
        };
      })
    );

    return alertsWithPatients;
  },
});

export const getUnreadAlertsCount = query({
  args: { doctorId: v.id("doctors") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const alerts = await ctx.db
      .query("alerts")
      .withIndex("by_doctor", (q) => q.eq("doctorId", args.doctorId))
      .filter((q) => q.eq(q.field("isRead"), false))
      .collect();

    return alerts.length;
  },
});

export const markAlertAsRead = mutation({
  args: { alertId: v.id("alerts") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    await ctx.db.patch(args.alertId, { isRead: true });
  },
});

export const getAllAlerts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const alerts = await ctx.db
      .query("alerts")
      .order("desc")
      .take(100);

    const alertsWithDetails = await Promise.all(
      alerts.map(async (alert) => {
        const patient = await ctx.db.get(alert.patientId);
        const doctor = await ctx.db.get(alert.doctorId);
        return {
          ...alert,
          patientName: patient?.name || "Unknown",
          doctorName: doctor?.name || "Unknown",
        };
      })
    );

    return alertsWithDetails;
  },
});
