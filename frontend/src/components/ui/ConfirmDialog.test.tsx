import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

function StatefulDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <ConfirmDialog
        open={open}
        title="Confirm action"
        description="This cannot be undone."
        confirmLabel="Confirm action"
        onCancel={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
      >
        <input aria-label="Reason" />
      </ConfirmDialog>
    </>
  );
}

describe('ConfirmDialog', () => {
  it('focuses the first control, handles Escape, traps Tab and restores focus', () => {
    render(<StatefulDialog />);

    const trigger = screen.getByRole('button', { name: 'Open dialog' });
    trigger.focus();
    fireEvent.click(trigger);

    const reason = screen.getByLabelText('Reason');
    expect(reason).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByRole('button', { name: 'Confirm action' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(reason).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(screen.getByRole('button', { name: 'Confirm action' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('uses generated title ids and calls onCancel from Escape', () => {
    const onCancel = vi.fn();

    render(
      <>
        <ConfirmDialog
          open
          title="First dialog"
          onConfirm={() => undefined}
          onCancel={onCancel}
        />
        <ConfirmDialog
          open
          title="Second dialog"
          onConfirm={() => undefined}
          onCancel={() => undefined}
        />
      </>,
    );

    const dialogs = screen.getAllByRole('dialog');
    const firstLabel = dialogs[0]!.getAttribute('aria-labelledby');
    const secondLabel = dialogs[1]!.getAttribute('aria-labelledby');

    expect(firstLabel).toBeTruthy();
    expect(firstLabel).not.toBe(secondLabel);
    expect(document.getElementById(firstLabel!)).toHaveTextContent('First dialog');
    expect(document.getElementById(secondLabel!)).toHaveTextContent('Second dialog');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
