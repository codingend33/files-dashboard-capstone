export const scopes = [
  // Add application-specific scopes here. These NEED to
  // be defined in the auth MS first, otherwise every
  // endpoint with a scope guard will return a 403.
  'example.scope.read',
  'file.delete',
] as const;
export type Scope = typeof scopes[number];

export const SCOPES_KEY = 'SCOPES';
