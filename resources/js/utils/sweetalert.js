import Swal from 'sweetalert2';
import { formatPrice } from '@/utils/format';
import 'sweetalert2/dist/sweetalert2.min.css';

/**
 * Custom SweetAlert2 Toast with countdown timer progress bar.
 */
export const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    showCloseButton: true,
    timer: 3500,
    timerProgressBar: true,
    didOpen: (toastEl) => {
        toastEl.onmouseenter = Swal.stopTimer;
        toastEl.onmouseleave = Swal.resumeTimer;
    },
    customClass: {
        popup: 'swal2-limousine-toast',
        timerProgressBar: 'swal2-limousine-progress',
    },
});

/**
 * Toast notifications with auto-timer.
 */
export const toast = {
    success: (title, text = '') =>
        Toast.fire({
            icon: 'success',
            iconColor: '#10b981',
            title: title || 'Success',
            text: text || undefined,
        }),

    error: (title, text = '') =>
        Toast.fire({
            icon: 'error',
            iconColor: '#ef4444',
            title: title || 'Error',
            text: text || undefined,
        }),

    warning: (title, text = '') =>
        Toast.fire({
            icon: 'warning',
            iconColor: '#f59e0b',
            title: title || 'Warning',
            text: text || undefined,
        }),

    info: (title, text = '') =>
        Toast.fire({
            icon: 'info',
            iconColor: '#6366f1',
            title: title || 'Info',
            text: text || undefined,
        }),
};

/**
 * Standard modal alert.
 */
export const showAlert = ({
    title,
    text,
    html,
    icon = 'info',
    confirmButtonText = 'OK',
    ...rest
}) => {
    return Swal.fire({
        title,
        text,
        html,
        icon,
        confirmButtonText,
        confirmButtonColor: '#6366f1',
        background: '#0f172a',
        color: '#f8fafc',
        customClass: {
            popup: 'swal2-limousine-modal',
            confirmButton: 'swal2-limousine-btn',
        },
        ...rest,
    });
};

export const showSuccessAlert = (title, text = '', options = {}) =>
    showAlert({
        title,
        text,
        icon: 'success',
        iconColor: '#10b981',
        confirmButtonColor: '#10b981',
        ...options,
    });

export const showErrorAlert = (title, text = '', options = {}) =>
    showAlert({
        title,
        text,
        icon: 'error',
        iconColor: '#ef4444',
        confirmButtonColor: '#ef4444',
        ...options,
    });

/**
 * Special Order Placed SweetAlert with timer and details.
 */
export const showOrderPlacedAlert = ({
    orderNumber,
    total,
    paymentMethod = 'Cash On Delivery',
    redirectDelay = 4000,
}) => {
    return Swal.fire({
        title: '🎉 Order Placed Successfully!',
        html: `
            <div style="font-size: 0.95rem; line-height: 1.6; color: #cbd5e1; margin-top: 10px; text-align: left; padding: 12px; background: rgba(15,23,42,0.8); border: 1px solid rgba(148,163,184,0.15); border-radius: 12px;">
                <p style="margin-bottom: 8px; color: #94a3b8;">Thank you for your order! Your purchase has been recorded.</p>
                ${orderNumber ? `<div style="display: flex; justify-content: space-between; margin-bottom: 4px;"><span style="color: #94a3b8;">Order Ref:</span><strong style="color: #818cf8;">#${orderNumber}</strong></div>` : ''}
                ${total ? `<div style="display: flex; justify-content: space-between; margin-bottom: 4px;"><span style="color: #94a3b8;">Total Amount:</span><strong style="color: #34d399;">${formatPrice(total)}</strong></div>` : ''}
                <div style="display: flex; justify-content: space-between;"><span style="color: #94a3b8;">Payment:</span><strong style="color: #f1f5f9; text-transform: uppercase;">${paymentMethod}</strong></div>
            </div>
        `,
        icon: 'success',
        iconColor: '#10b981',
        confirmButtonText: 'View Order Details',
        confirmButtonColor: '#6366f1',
        background: '#0b0f17',
        color: '#f8fafc',
        timer: redirectDelay,
        timerProgressBar: true,
        customClass: {
            popup: 'swal2-limousine-modal',
            timerProgressBar: 'swal2-limousine-progress-success',
        },
    });
};

/**
 * Confirm dialog with Promise<boolean>.
 */
export const confirmDialog = async ({
    title = 'Are you sure?',
    text = '',
    confirmButtonText = 'Yes, Proceed',
    cancelButtonText = 'Cancel',
    icon = 'warning',
}) => {
    const result = await Swal.fire({
        title,
        text,
        icon,
        iconColor: '#f59e0b',
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#475569',
        background: '#0f172a',
        color: '#f8fafc',
        customClass: {
            popup: 'swal2-limousine-modal',
        },
    });
    return result.isConfirmed;
};

export default Swal;
