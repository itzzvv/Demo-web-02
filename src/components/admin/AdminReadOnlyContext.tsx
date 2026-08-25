import React, { createContext, useContext, useState, useCallback } from 'react';

export interface AdminReadOnlyContextType {
  isReadOnlyPreview: boolean;
  notifyReadOnlyAction: (actionName?: string) => void;
  readOnlyNoticeToast: string | null;
  dismissNoticeToast: () => void;
  maskEmail: (email?: string | null) => string;
  maskPhone: (phone?: string | null) => string;
  maskAddress: (address?: string | null) => string;
}

// Utility functions for anonymizing sensitive PII in demo/preview mode
export function maskEmail(email?: string | null): string {
  if (!email) return '—';
  const parts = email.split('@');
  if (parts.length !== 2) return '***@***.***';
  const name = parts[0];
  const domain = parts[1];
  const maskedName = name.length > 2 ? `${name[0]}***${name[name.length - 1]}` : `${name[0]}***`;
  return `${maskedName}@${domain}`;
}

export function maskPhone(phone?: string | null): string {
  if (!phone) return '—';
  const cleaned = phone.trim();
  if (cleaned.length < 6) return '+91 **********';
  const prefix = cleaned.slice(0, 4);
  const suffix = cleaned.slice(-2);
  return `${prefix} **** **${suffix}`;
}

export function maskAddress(address?: string | null): string {
  if (!address) return '—';
  return 'Address details masked for client preview';
}

const AdminReadOnlyContext = createContext<AdminReadOnlyContextType>({
  isReadOnlyPreview: false,
  notifyReadOnlyAction: () => {},
  readOnlyNoticeToast: null,
  dismissNoticeToast: () => {},
  maskEmail: (email) => email || '—',
  maskPhone: (phone) => phone || '—',
  maskAddress: (addr) => addr || '—',
});

export const AdminReadOnlyProvider: React.FC<{
  isReadOnlyPreview?: boolean;
  children: React.ReactNode;
}> = ({ isReadOnlyPreview = false, children }) => {
  const [readOnlyNoticeToast, setReadOnlyNoticeToast] = useState<string | null>(null);

  const notifyReadOnlyAction = useCallback((actionName?: string) => {
    const message = actionName
      ? `Read-only demo — ${actionName} is disabled.`
      : 'Read-only demo — administrative changes and database mutations are disabled.';
    
    setReadOnlyNoticeToast(message);
    
    // Auto dismiss after 4 seconds
    setTimeout(() => {
      setReadOnlyNoticeToast((current) => (current === message ? null : current));
    }, 4000);
  }, []);

  const dismissNoticeToast = useCallback(() => {
    setReadOnlyNoticeToast(null);
  }, []);

  const contextMaskEmail = useCallback(
    (email?: string | null) => (isReadOnlyPreview ? maskEmail(email) : email || '—'),
    [isReadOnlyPreview]
  );

  const contextMaskPhone = useCallback(
    (phone?: string | null) => (isReadOnlyPreview ? maskPhone(phone) : phone || '—'),
    [isReadOnlyPreview]
  );

  const contextMaskAddress = useCallback(
    (addr?: string | null) => (isReadOnlyPreview ? maskAddress(addr) : addr || '—'),
    [isReadOnlyPreview]
  );

  return (
    <AdminReadOnlyContext.Provider
      value={{
        isReadOnlyPreview,
        notifyReadOnlyAction,
        readOnlyNoticeToast,
        dismissNoticeToast,
        maskEmail: contextMaskEmail,
        maskPhone: contextMaskPhone,
        maskAddress: contextMaskAddress,
      }}
    >
      {children}
    </AdminReadOnlyContext.Provider>
  );
};

export const useAdminReadOnly = () => useContext(AdminReadOnlyContext);
