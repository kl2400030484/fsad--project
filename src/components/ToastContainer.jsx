import { useToast } from "../context/ToastContext";

const TYPE_CLASS = {
  success: "toast-success",
  error: "toast-error",
  warning: "toast-warning",
  info: "toast-info",
};

function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          className={`toast-item ${TYPE_CLASS[toast.type] || TYPE_CLASS.info}`}
          onClick={() => dismissToast(toast.id)}
        >
          <span>{toast.message}</span>
        </button>
      ))}
    </div>
  );
}

export default ToastContainer;
