import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ProfileEditModal, type ProfileUpdateError } from '../ProfileEditModal';
import type { ProfileFormData } from '../../../utils/profile';
import { aUserProfile } from '../../../test/builders';

const emptyForm: ProfileFormData = {
    firstName: 'Olena', lastName: 'Koval', middleName: '', phoneNumber: '+380501234567',
    country: '', displayName: '', birthDate: '',
};

function Harness({ onSave, updateError = null, onReauth = vi.fn() }: {
    onSave: (data: ProfileFormData) => void;
    updateError?: ProfileUpdateError | null;
    onReauth?: () => void;
}) {
    const [formData, setFormData] = useState(emptyForm);
    const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    return (
        <ProfileEditModal
            isOpen
            user={aUserProfile()}
            formData={formData}
            isUpdating={false}
            updateError={updateError}
            verificationState={{ isSent: false, code: '', isLoading: false, error: '' }}
            onClose={vi.fn()}
            onSubmit={(e) => { e.preventDefault(); onSave(formData); }}
            onInputChange={change}
            onSelectChange={change}
            onSendVerification={vi.fn()}
            onConfirmVerification={vi.fn()}
            onVerificationCodeChange={vi.fn()}
            onReauth={onReauth}
        />
    );
}

describe('ProfileEditModal', () => {
    it('submits the ISO country code while showing the translated name', async () => {
        const onSave = vi.fn();
        const user = userEvent.setup();
        render(<Harness onSave={onSave} />);

        const select = screen.getByLabelText('Country');
        const ukraine = screen.getByRole('option', { name: 'Ukraine' });
        expect(ukraine).toHaveValue('UA');

        await user.selectOptions(select, 'Ukraine');
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ country: 'UA' }));
    });

    it('offers a re-auth button when saving a phone change needs a fresh login', async () => {
        const onReauth = vi.fn();
        const user = userEvent.setup();
        render(<Harness onSave={vi.fn()} onReauth={onReauth} updateError={{ reauth: true, message: 'Please sign in again to change your phone number.' }} />);

        expect(screen.getByRole('alert')).toHaveTextContent('Please sign in again to change your phone number.');
        await user.click(screen.getByRole('button', { name: 'Sign in again' }));
        expect(onReauth).toHaveBeenCalled();
    });
});
