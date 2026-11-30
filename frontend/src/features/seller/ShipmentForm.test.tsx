import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ordersApi } from '../../services/api/endpoints';
import type { Shipment } from '../../types/api';
import { ShipmentForm } from './ShipmentForm';

vi.mock('../../services/api/endpoints', () => ({
  ordersApi: { createShipment: vi.fn(), updateShipment: vi.fn() },
}));

const shipment: Shipment = {
  id: 77,
  order_id: 9,
  carrier: 'Canada Post',
  tracking_number: 'OLD123',
  status: 'shipped',
  shipped_at: '2026-11-20T10:00:00Z',
  delivered_at: null,
  created_at: '2026-11-20T10:00:00Z',
};

function renderForm(props: { orderId?: number; shipment?: Shipment } = { orderId: 9 }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ShipmentForm {...props} />
    </QueryClientProvider>,
  );
}

describe('ShipmentForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(ordersApi.createShipment).mockResolvedValue(shipment);
    vi.mocked(ordersApi.updateShipment).mockResolvedValue(shipment);
  });

  it('creates a shipment with trimmed values and a null label path', async () => {
    renderForm({ orderId: 9 });

    fireEvent.change(screen.getByLabelText('Carrier'), { target: { value: '  Purolator  ' } });
    fireEvent.change(screen.getByLabelText('Tracking number'), {
      target: { value: ' TRACK-123 ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Record shipment' }));

    await waitFor(() =>
      expect(ordersApi.createShipment).toHaveBeenCalledWith(9, {
        carrier: 'Purolator',
        tracking_number: 'TRACK-123',
        status: 'shipped',
        label_path: null,
      }),
    );
    expect(ordersApi.updateShipment).not.toHaveBeenCalled();
  });

  it('updates an existing shipment instead of creating a duplicate', async () => {
    renderForm({ shipment });

    expect(screen.getByLabelText('Carrier')).toHaveValue('Canada Post');
    fireEvent.click(screen.getByRole('button', { name: 'Update shipment' }));

    await waitFor(() =>
      expect(ordersApi.updateShipment).toHaveBeenCalledWith(77, {
        carrier: 'Canada Post',
        tracking_number: 'OLD123',
        status: 'shipped',
        label_path: null,
      }),
    );
    expect(ordersApi.createShipment).not.toHaveBeenCalled();
  });
});
