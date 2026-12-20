import { demo, isDemo, request } from "./client.js";

export const getAlertSettings = (signal) => {
  if (isDemo()) return demo("readSettings");
  return request("/api/me/settings", { signal });
};

export const updateCautionAlert = (enabled) => {
  if (isDemo()) return demo("saveSettings", enabled);
  return request("/api/me/settings", {
    method: "PATCH",
    body: { caution_alert_enabled: enabled },
  });
};
