import { route } from "@/server/route";
import { saveSettings } from "@/server/services/settings";
import { settingsSchema } from "@/shared/schemas";

export const PATCH = route({ schema: settingsSchema }, ({ member, body }) => saveSettings(member, body));
