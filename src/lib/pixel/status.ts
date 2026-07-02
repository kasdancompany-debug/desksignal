import { getLastLiveEventAt } from "./event-store";

export type PixelInstallStatus = "installed" | "not_detected";

const INSTALLED_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function getPixelInstallStatus(siteId: string): {
  status: PixelInstallStatus;
  lastEventAt: string | null;
} {
  const lastEventAt = getLastLiveEventAt(siteId);

  if (!lastEventAt) {
    return { status: "not_detected", lastEventAt: null };
  }

  const age = Date.now() - new Date(lastEventAt).getTime();
  if (age <= INSTALLED_WINDOW_MS) {
    return { status: "installed", lastEventAt };
  }

  return { status: "not_detected", lastEventAt };
}
