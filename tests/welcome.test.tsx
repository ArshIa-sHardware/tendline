// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(cleanup);
import { Welcome } from '../src/features/Welcome';
import { freshState } from '../src/lib/model';

describe('first visit', () => {
  it('saves names and starts a care partner in their own view', async () => {
    const save = vi.fn().mockResolvedValue(true);
    const done = vi.fn();
    render(<Welcome notebook={freshState()} save={save} busy={false} onDone={done} />);
    fireEvent.click(screen.getByLabelText('I’m a care partner'));
    fireEvent.change(screen.getByLabelText('Name of the person you care for'), { target: { value: 'Walt' } });
    fireEvent.change(screen.getByLabelText('Your first name'), { target: { value: 'June' } });
    fireEvent.click(screen.getByText('Skip medicine for now'));
    await vi.waitFor(() => expect(done).toHaveBeenCalledWith('cp', false));
    expect(save.mock.calls[0][0].names).toEqual({ pd: 'Walt', cp: 'June' });
    expect(save.mock.calls[0][0].entries).toEqual([]);
  });
  it('asks for a name before continuing', () => {
    const save = vi.fn();
    render(<Welcome notebook={freshState()} save={save} busy={false} onDone={vi.fn()} />);
    fireEvent.click(screen.getByText('Skip medicine for now'));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('first name');
  });
});
