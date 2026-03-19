import "server-only";

export const parsePermissionsHeader = (value: string | null): string[] => {
  if (!value) return [];
  const trimmed = value.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed.filter((entry): entry is string => typeof entry === "string");
    }
  } catch {
    // fall back to comma-separated values
  }

  return trimmed
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
};

export const normalizePermissions = (permissions: string[]): string[] => {
  return permissions.map((permission) => permission.toLowerCase());
};

export const hasPermission = (
  permissions: string[],
  permission: string,
): boolean => {
  const normalized = normalizePermissions(permissions);
  return normalized.includes(permission.toLowerCase());
};
