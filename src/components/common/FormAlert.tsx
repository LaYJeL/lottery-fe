interface FormAlertProps {
    message: string | null;
}

/** Inline error block for forms and dialogs (`role="alert"`); renders nothing without a message. */
export function FormAlert({ message }: FormAlertProps) {
    if (!message) return null;
    return (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            {message}
        </p>
    );
}
