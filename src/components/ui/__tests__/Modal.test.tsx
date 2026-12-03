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

    it('moves focus to the page heading when the opener is gone on close', async () => {
        function RemovingOpener() {
            const [open, setOpen] = useState(false);
            const [showOpener, setShowOpener] = useState(true);
            return (
                <>
                    <h1 tabIndex={-1} data-focus-fallback="">Page title</h1>
                    {showOpener && <button onClick={() => setOpen(true)}>Open row action</button>}
                    <Modal isOpen={open} onClose={() => setOpen(false)} title="Decision">
                        <button onClick={() => { setShowOpener(false); setOpen(false); }}>Decide</button>
                    </Modal>
                </>
            );
        }
        const user = userEvent.setup();
        render(<RemovingOpener />);
        await user.click(screen.getByRole('button', { name: 'Open row action' }));

        await user.click(screen.getByRole('button', { name: 'Decide' }));

        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Page title' })).toHaveFocus();
    });

    it('restores body overflow only after the last of stacked modals closes, in any order', () => {
        document.body.style.overflow = 'auto';
        const { rerender } = render(
            <>
                <Modal isOpen onClose={() => {}} title="Bottom"><p>a</p></Modal>
                <Modal isOpen onClose={() => {}} title="Top"><p>b</p></Modal>
            </>,
        );
        expect(document.body.style.overflow).toBe('hidden');

        // Close the bottom one first, then the top one.
        rerender(
            <>
                <Modal isOpen={false} onClose={() => {}} title="Bottom"><p>a</p></Modal>
                <Modal isOpen onClose={() => {}} title="Top"><p>b</p></Modal>
            </>,
        );
        expect(document.body.style.overflow).toBe('hidden');
        rerender(
            <>
                <Modal isOpen={false} onClose={() => {}} title="Bottom"><p>a</p></Modal>
                <Modal isOpen={false} onClose={() => {}} title="Top"><p>b</p></Modal>
            </>,
        );
        expect(document.body.style.overflow).toBe('auto');
        document.body.style.overflow = '';
    });

    it('ignores Escape, backdrop click and the X button while closeDisabled', async () => {
        const onClose = vi.fn();
        const user = userEvent.setup();
        const { rerender } = render(<Modal isOpen onClose={onClose} title="Busy" closeDisabled><button>Working</button></Modal>);
        const closeButton = screen.getByRole('button', { name: 'Close' });

        expect(closeButton).toBeDisabled();
        await user.keyboard('{Escape}');
        await user.click(screen.getByRole('dialog').parentElement!);
        await user.click(closeButton);
        expect(onClose).not.toHaveBeenCalled();

        rerender(<Modal isOpen onClose={onClose} title="Busy"><button>Working</button></Modal>);
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('focuses the dialog itself when it has no focusable content', async () => {
        render(<Modal isOpen onClose={() => {}} showCloseButton={false}><p>Read only</p></Modal>);
        expect(screen.getByRole('dialog')).toHaveFocus();
    });
});
