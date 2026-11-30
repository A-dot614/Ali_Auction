import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { ordersApi } from '../../services/api/endpoints';
import type { Shipment } from '../../types/api';

const statuses = ['pending', 'shipped', 'in_transit', 'delivered', 'exception'];

export function ShipmentForm({
  orderId,
  shipment,
  onSuccess,
}: {
  orderId?: number | string;
  shipment?: Shipment;
  onSuccess?: () => void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [carrier, setCarrier] = useState(shipment?.carrier ?? '');
  const [trackingNumber, setTrackingNumber] = useState(shipment?.tracking_number ?? '');
  const [status, setStatus] = useState(shipment?.status ?? 'shipped');
  const [labelPath, setLabelPath] = useState(shipment?.label_path ?? '');

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        carrier: carrier.trim(),
        tracking_number: trackingNumber.trim(),
        status,
        label_path: labelPath.trim() || null,
      };

      return shipment
        ? ordersApi.updateShipment(shipment.id, payload)
        : ordersApi.createShipment(orderId!, payload);
    },
    onSuccess: async (saved) => {
      const orderKey = shipment?.order_id ?? orderId;
      toast.success(shipment ? 'Shipment updated.' : 'Shipment recorded.');
      if (!shipment) {
        setCarrier('');
        setTrackingNumber('');
        setLabelPath('');
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shipments', orderKey] }),
        queryClient.invalidateQueries({ queryKey: ['seller', 'orders'] }),
      ]);
      onSuccess?.();
      return saved;
    },
    onError: (error: unknown) => {
      toast.error(
        isApiClientError(error) ? error.message : 'Unable to save the shipment.',
      );
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (orderId === undefined && !shipment) {
      return;
    }
    mutation.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <Field label="Carrier" name={`carrier-${shipment?.id ?? 'new'}`}>
        <Input
          id={`carrier-${shipment?.id ?? 'new'}`}
          name={`carrier-${shipment?.id ?? 'new'}`}
          required
          maxLength={120}
          placeholder="Canada Post"
          value={carrier}
          onChange={(event) => setCarrier(event.target.value)}
        />
      </Field>
      <Field label="Tracking number" name={`tracking-${shipment?.id ?? 'new'}`}>
        <Input
          id={`tracking-${shipment?.id ?? 'new'}`}
          name={`tracking-${shipment?.id ?? 'new'}`}
          required
          maxLength={120}
          value={trackingNumber}
          onChange={(event) => setTrackingNumber(event.target.value)}
        />
      </Field>
      <Field label="Status" name={`status-${shipment?.id ?? 'new'}`}>
        <select
          id={`status-${shipment?.id ?? 'new'}`}
          name={`status-${shipment?.id ?? 'new'}`}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
        >
          {statuses.map((option) => (
            <option key={option} value={option}>
              {option.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Label path (optional)" name={`label-${shipment?.id ?? 'new'}`}>
        <Input
          id={`label-${shipment?.id ?? 'new'}`}
          name={`label-${shipment?.id ?? 'new'}`}
          maxLength={500}
          value={labelPath}
          onChange={(event) => setLabelPath(event.target.value)}
        />
      </Field>
      <div>
        <Button type="submit" isLoading={mutation.isPending}>
          {shipment ? 'Update shipment' : 'Record shipment'}
        </Button>
      </div>
    </form>
  );
}
