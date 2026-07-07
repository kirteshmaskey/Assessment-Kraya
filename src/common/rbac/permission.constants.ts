export const PERMISSION_ENTITIES = ['item', 'indent', 'mi', 'rfq', 'vendor'] as const;
export type PermissionEntity = (typeof PERMISSION_ENTITIES)[number];

export const PERMISSION_ACTIONS = ['create', 'read', 'update', 'delete'] as const;
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];
