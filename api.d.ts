/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as alerts from "../alerts.js";
import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as doctors from "../doctors.js";
import type * as http from "../http.js";
import type * as patients from "../patients.js";
import type * as router from "../router.js";
import type * as treatmentNotes from "../treatmentNotes.js";
import type * as vitals from "../vitals.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  alerts: typeof alerts;
  analytics: typeof analytics;
  auth: typeof auth;
  doctors: typeof doctors;
  http: typeof http;
  patients: typeof patients;
  router: typeof router;
  treatmentNotes: typeof treatmentNotes;
  vitals: typeof vitals;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
