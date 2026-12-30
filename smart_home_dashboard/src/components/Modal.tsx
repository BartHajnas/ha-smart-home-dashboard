import { CSSProperties, ReactNode, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  wide?: boolean;
  accent?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  wide = false,
  accent,
  icon,
  badge,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const panelStyle = {
    '--modal-accent': accent || '#38bdf8',
  } as CSSProperties;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className={`modal-panel ${wide ? 'modal-wide' : ''}`}
            style={panelStyle}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }}
          >
            <div className="modal-accent-wash" aria-hidden="true" />
            <div className="modal-accent-line" aria-hidden="true" />
            <div className="modal-grab-bar" aria-hidden="true" />
            <div className="modal-header">
              <div className="modal-header-left">
                {icon && <div className="modal-header-icon">{icon}</div>}
                <div className="modal-header-titles">
                  <h2 className="modal-title">{title}</h2>
                  {subtitle && <p className="modal-subtitle">{subtitle}</p>}
                </div>
              </div>
              <div className="modal-header-right">
                {badge}
                <motion.button
                  type="button"
                  className="modal-close"
                  whileTap={{ scale: 0.88 }}
                  onClick={onClose}
                  aria-label="Close popup"
                >
                  <X size={18} />
                </motion.button>
              </div>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
