import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';
import { cn } from '../../utils/classNames';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  isLoading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  variant = 'danger',
  isLoading = false,
}) => {
  const iconConfig = {
    danger: {
      bg: 'bg-rose-100 text-rose-600',
      icon: <AlertTriangle className="w-6 h-6" />,
      btnVariant: 'danger' as const,
    },
    warning: {
      bg: 'bg-amber-100 text-amber-600',
      icon: <AlertCircle className="w-6 h-6" />,
      btnVariant: 'primary' as const,
    },
    primary: {
      bg: 'bg-blue-100 text-blue-600',
      icon: <HelpCircle className="w-6 h-6" />,
      btnVariant: 'primary' as const,
    },
  };

  const config = iconConfig[variant];

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="sm">
      <div className="flex flex-col items-center text-center p-2">
        <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4', config.bg)}>
          {config.icon}
        </div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
        <p className="text-sm text-slate-500 mb-6 max-w-xs">{message}</p>
        <div className="flex items-center justify-end gap-3 w-full">
          <Button variant="outline" onClick={onClose} disabled={isLoading} className="flex-1">
            {cancelText}
          </Button>
          <Button
            variant={config.btnVariant}
            onClick={onConfirm}
            isLoading={isLoading}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
