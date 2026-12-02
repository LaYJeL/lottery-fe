import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Modal } from '../Modal';

function Harness({ title = 'Dialog title', onClose }: { title?: string; onClose?: () => void }) {
    const [open, setOpen] = useState(false);
    const close = () => {
        onClose?.();
        setOpen(false);
    };
    return (
        <>
            <button onClick={() => setOpen(true)}>Open {title}</button>
            <Modal isOpen={open} onClose={close} title={title}>
                <input aria-label="first field" />
                <button>Last action</button>
            </Modal>
        </>
    );
}

describe('Modal', () => {
    it('moves focus into the dialog on open', async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(screen.getByRole('button', { name: 'Open Dialog title' }));

        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveAttribute('aria-modal', 'true');
        // First focusable element is the close button in the header.
        expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
        expect(dialog.contains(document.activeElement)).toBe(true);
    });

    it('wraps Tab and Shift+Tab inside the dialog', async () => {
        const user = userEvent.setup();
        render(<Harness />);
        await user.click(screen.getByRole('button', { name: 'Open Dialog title' }));

        const closeButton = screen.getByRole('button', { name: 'Close' });
        const lastAction = screen.getByRole('button', { name: 'Last action' });

        await user.tab();
        expect(screen.getByLabelText('first field')).toHaveFocus();
        await user.tab();
        expect(lastAction).toHaveFocus();
        await user.tab();
        expect(closeButton).toHaveFocus();
        await user.tab({ shift: true });
        expect(lastAction).toHaveFocus();
    });

    it('closes on Escape and returns focus to the opener', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        render(<Harness onClose={onClose} />);
        const opener = screen.getByRole('button', { name: 'Open Dialog title' });
        await user.click(opener);
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        await user.keyboard('{Escape}');

        expect(onClose).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(opener).toHaveFocus();
    });

    it('links the title with a unique aria-labelledby id per instance', () => {
        render(
            <>
                <Modal isOpen onClose={() => {}} title="First"><p>a</p></Modal>
                <Modal isOpen onClose={() => {}} title="Second"><p>b</p></Modal>
            </>,
        );
        const [first, second] = screen.getAllByRole('dialog');
        const firstId = first.getAttribute('aria-labelledby');
        const secondId = second.getAttribute('aria-labelledby');
        expect(firstId).toBeTruthy();
        expect(secondId).toBeTruthy();
        expect(firstId).not.toBe(secondId);
        expect(document.getElementById(firstId!)).toHaveTextContent('First');
        expect(document.getElementById(secondId!)).toHaveTextContent('Second');
        expect(screen.getByRole('dialog', { name: 'First' })).toBe(first);
    });

    it('focuses the dialog itself when it has no focusable content', async () => {
        render(<Modal isOpen onClose={() => {}} showCloseButton={false}><p>Read only</p></Modal>);
        expect(screen.getByRole('dialog')).toHaveFocus();
    });
});
