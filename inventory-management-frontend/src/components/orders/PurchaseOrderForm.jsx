import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Trash2, Plus } from 'lucide-react';

export const PurchaseOrderForm = ({ onSubmit, initialData, suppliers = [], products = [], loading }) => {
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialData || {
      supplierId: '',
      items: [{ productId: '', quantity: 1, unitCost: '' }],
      notes: ''
    }
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-1">Supplier</label>
        <select {...register('supplierId', { required: 'Required' })} className="w-full px-3 py-2 border rounded-lg">
          <option value="">Select Supplier</option>
          {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        {errors.supplierId && <p className="text-red-500 text-sm mt-1">{errors.supplierId.message}</p>}
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium">Items</label>
        {fields.map((field, index) => (
          <div key={field.id} className="flex gap-4 items-end bg-gray-50 p-3 rounded-lg">
            <div className="flex-1">
              <label className="text-xs text-gray-500">Product</label>
              <select {...register(`items.${index}.productId`, { required: true })} className="w-full px-2 py-1 border rounded">
                <option value="">Select...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="w-24">
              <label className="text-xs text-gray-500">Qty</label>
              <Input type="number" min="1" {...register(`items.${index}.quantity`, { required: true })} />
            </div>
            <div className="w-32">
              <label className="text-xs text-gray-500">Cost</label>
              <Input type="number" step="0.01" {...register(`items.${index}.unitCost`, { required: true })} />
            </div>
            <button type="button" onClick={() => remove(index)} className="p-2 text-red-600 hover:bg-red-50 rounded">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        <Button type="button" variant="secondary" size="sm" onClick={() => append({ productId: '', quantity: 1, unitCost: '' })}>
          <Plus className="w-4 h-4 mr-2" /> Add Item
        </Button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Notes</label>
        <textarea {...register('notes')} className="w-full px-3 py-2 border rounded-lg" rows={3} />
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={loading}>Save Purchase Order</Button>
      </div>
    </form>
  );
};