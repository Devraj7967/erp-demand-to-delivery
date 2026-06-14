import { FiX } from 'react-icons/fi';

const Modal = ({ title, open, onClose, children }) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 p-4 backdrop-blur-md">
      <button type="button" aria-label="Close modal" className="absolute inset-0 h-full w-full" onClick={onClose} />
      <div className="relative flex min-h-full items-center justify-center">
        <div className="panel-surface max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[34px] shadow-float">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-5">
            <div>
              <p className="section-kicker">Workspace Form</p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950">{title}</h3>
            </div>
            <button type="button" onClick={onClose} className="btn-secondary gap-2 px-3 py-2">
              <FiX />
              <span>Close</span>
            </button>
          </div>
          <div className="max-h-[calc(90vh-6rem)] overflow-y-auto px-6 py-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
