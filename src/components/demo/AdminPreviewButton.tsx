import React from 'react';
import { Eye } from 'lucide-react';

interface AdminPreviewButtonProps {
  onClick: () => void;
  className?: string;
}

/**
 * Temporary Discreet Entry Point for Client Admin Demonstration
 * Completely isolated from real admin credentials and backend state.
 */
export const AdminPreviewButton: React.FC<AdminPreviewButtonProps> = ({
  onClick,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      type="button"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-[#C4A48A] hover:text-[#FAF7F2] hover:bg-[#3D1E14]/60 border border-[#5B331A]/60 transition-all cursor-pointer ${className}`}
      title="Open temporary read-only Admin Panel preview"
    >
      <Eye className="w-3.5 h-3.5 text-[#E58C36]" />
      <span>Admin Panel Preview</span>
      <span className="px-1 py-0.2 bg-[#E58C36]/20 text-[#E58C36] text-[9px] rounded font-bold uppercase tracking-wider">
        Demo
      </span>
    </button>
  );
};
