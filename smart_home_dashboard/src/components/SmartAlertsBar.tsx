import { memo } from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface SmartAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  onClick?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
}

interface SmartAlertsBarProps {
  alerts: SmartAlert[];
}

export const SmartAlertsBar = memo(function SmartAlertsBar({ alerts }: SmartAlertsBarProps) {
  if (alerts.length === 0) return null;

  return (
    <div id="smart-alerts-bar" className="smart-alerts-bar" role="status" aria-live="polite">
      {alerts.map((alert) => {
        const Icon =
          alert.severity === 'critical'
            ? AlertTriangle
            : alert.severity === 'warning'
              ? Info
              : CheckCircle2;
        return (
          <div key={alert.id} className={`smart-alert-chip ${alert.severity}`}>
            <button
              type="button"
              className="smart-alert-main"
              onClick={alert.onClick}
            >
              <Icon size={14} className="smart-alert-icon" />
              <span className="smart-alert-title">{alert.title}</span>
              <span className="smart-alert-detail">{alert.detail}</span>
            </button>
            {alert.dismissible && alert.onDismiss && (
              <button
                type="button"
                className="smart-alert-dismiss"
                aria-label={`Dismiss ${alert.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  alert.onDismiss?.();
                }}
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
});
