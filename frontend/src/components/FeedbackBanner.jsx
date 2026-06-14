import { useEffect, useRef } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiInfo } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';

const getToneFromMessage = (message = '') => {
  const normalized = message.toLowerCase();

  if (normalized.includes('unable') || normalized.includes('error') || normalized.includes('failed')) {
    return 'error';
  }

  if (normalized.includes('warning') || normalized.includes('attention')) {
    return 'warning';
  }

  if (
    normalized.includes('created') ||
    normalized.includes('updated') ||
    normalized.includes('activated') ||
    normalized.includes('confirmed') ||
    normalized.includes('completed') ||
    normalized.includes('success')
  ) {
    return 'success';
  }

  return 'info';
};

const toneStyles = {
  success: {
    icon: FiCheckCircle,
    className: 'border-emerald-200/80 bg-emerald-50/90 text-emerald-900'
  },
  error: {
    icon: FiAlertTriangle,
    className: 'border-rose-200/80 bg-rose-50/90 text-rose-900'
  },
  warning: {
    icon: FiAlertTriangle,
    className: 'border-amber-200/80 bg-amber-50/90 text-amber-900'
  },
  info: {
    icon: FiInfo,
    className: 'border-sky-200/80 bg-sky-50/90 text-sky-900'
  }
};

const FeedbackBanner = ({ message, title = 'Workspace Update', tone }) => {
  const { notify } = useToast();
  const lastMessageRef = useRef('');

  useEffect(() => {
    if (!message || message === lastMessageRef.current) {
      return;
    }

    const resolvedTone = tone || getToneFromMessage(message);
    notify({
      title,
      message,
      tone: resolvedTone
    });
    lastMessageRef.current = message;
  }, [message, notify, title, tone]);

  if (!message) {
    return null;
  }

  const resolvedTone = tone || getToneFromMessage(message);
  const style = toneStyles[resolvedTone] || toneStyles.info;
  const Icon = style.icon;

  return (
    <div className={`feedback-banner ${style.className}`}>
      <div className="flex items-start gap-3">
        <div className="rounded-2xl bg-white/70 p-2">
          <Icon className="text-lg" />
        </div>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-sm leading-6 opacity-90">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default FeedbackBanner;
