export interface ShellAuthContext {
  accessToken: string | null;
  permissions: string[];
  roles: string[];
  isSuperAdmin: boolean;
}

declare global {
  interface Window {
    __shellAuthContext?: ShellAuthContext;
  }
}

const EMPTY_AUTH_CONTEXT: ShellAuthContext = {
  accessToken: null,
  permissions: [],
  roles: [],
  isSuperAdmin: false,
};

export const SHELL_PERMISSIONS_EVENT = 'shell:permissions-loaded';

export function getShellAuthContext(): ShellAuthContext {
  return window.__shellAuthContext ?? { ...EMPTY_AUTH_CONTEXT };
}

export function clearShellAuthContext(): void {
  window.__shellAuthContext = { ...EMPTY_AUTH_CONTEXT };
}
