import React, { useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';

import { productApi } from '../../api/productApi';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

const schema = yup.object({
  sku: yup.string().required('SKU is required').max(100),
  name: yup.string().required('Name is required').max(255),
  description: yup.string().nullable(),
  categoryId: yup.number().nullable(),
  unitPrice: yup.number().required('Unit price is required').min(0),
  costPrice: yup.number().required('Cost price is required').min(0),
  quantityOnHand: yup.number().min(0).nullable(),
  reorderPoint: yup.number().min(0).nullable(),
  reorderQuantity: yup.number().min(1).nullable(),
  autoReorderEnabled: yup.boolean(),
  expiryDate: yup.string().nullable(), // <-- ADDED
  unitOfMeasure: yup.string().nullable(),
  location: yup.string().nullable(),
  barcode: yup.string().nullable(),
  imageUrl: yup.string().nullable(),
});

export const ProductForm = ({ product, onSuccess, onCancel }) => {
  const isEdit = !!product;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      sku: '',
      name: '',
      description: '',
      categoryId: null,
      unitPrice: 0,
      costPrice: 0,
      quantityOnHand: 0,
      reorderPoint: 10,
      reorderQuantity: 50,
      autoReorderEnabled: false,
      expiryDate: '', // <-- ADDED
      unitOfMeasure: 'UNIT',
      location: '',
      barcode: '',
      imageUrl: '',
    },
  });

  useEffect(() => {
    if (product) {
      reset({
        sku: product.sku ?? '',
        name: product.name ?? '',
        description: product.description ?? '',
        categoryId: product.categoryId ?? null,
        unitPrice: product.unitPrice ?? 0,
        costPrice: product.costPrice ?? 0,
        quantityOnHand: product.quantityOnHand ?? 0,
        reorderPoint: product.reorderPoint ?? 10,
        reorderQuantity: product.reorderQuantity ?? 50,
        autoReorderEnabled: product.autoReorderEnabled ?? false,
        expiryDate: product.expiryDate ?? '', // <-- ADDED
        unitOfMeasure: product.unitOfMeasure ?? 'UNIT',
        location: product.location ?? '',
        barcode: product.barcode ?? '',
        imageUrl: product.imageUrl ?? '',
      });
    }
  }, [product, reset]);

  const createMutation = useMutation({
    mutationFn: (payload) => productApi.create(payload),
    onSuccess: () => {
      toast.success('Product created');
      onSuccess?.();
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to create product'),
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => productApi.update(product.id, payload),
    onSuccess: () => {
      toast.success('Product updated');
      onSuccess?.();
    },
    onError: (e) => toast.error(e?.response?.data?.message || 'Failed to update product'),
  });

  const onSubmit = (data) => {
    const payload = {
      ...data,
      unitPrice: Number(data.unitPrice),
      costPrice: Number(data.costPrice),
      quantityOnHand: isEdit ? undefined : Number(data.quantityOnHand ?? 0),
      reorderPoint: Number(data.reorderPoint ?? 0),
      reorderQuantity: Number(data.reorderQuantity ?? 1),
      autoReorderEnabled: Boolean(data.autoReorderEnabled),
      expiryDate: data.expiryDate || null, // <-- ADDED
    };

    if (isEdit) updateMutation.mutate(payload);
    else createMutation.mutate(payload);
  };

  const loading = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="SKU *" disabled={isEdit} error={errors.sku?.message} {...register('sku')} />
        <Input label="Name *" error={errors.name?.message} {...register('name')} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          rows={3}
          className="w-full px-3 py-2 border rounded-lg"
          {...register('description')}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Input label="Unit Price *" type="number" step="0.01" error={errors.unitPrice?.message} {...register('unitPrice')} />
        <Input label="Cost Price *" type="number" step="0.01" error={errors.costPrice?.message} {...register('costPrice')} />
        <Input label="Unit of Measure" error={errors.unitOfMeasure?.message} {...register('unitOfMeasure')} />
      </div>

      {!isEdit && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input label="Quantity on Hand" type="number" error={errors.quantityOnHand?.message} {...register('quantityOnHand')} />
          <Input label="Reorder Point" type="number" error={errors.reorderPoint?.message} {...register('reorderPoint')} />
          <Input label="Reorder Quantity" type="number" error={errors.reorderQuantity?.message} {...register('reorderQuantity')} />
        </div>
      )}

      {/* AUTOMATION SECTION */}
      <Card title="Automation Settings" className="mt-4 bg-gray-50 border border-gray-200">
        <div className="flex items-start gap-3 p-2">
          <input
            type="checkbox"
            id="autoReorder"
            className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            {...register('autoReorderEnabled')}
          />
          <div>
            <label htmlFor="autoReorder" className="font-bold text-gray-900 block text-sm">
              Enable Auto-Reorder Bot
            </label>
            <p className="text-xs text-gray-500 mt-1">
              Automatically places a Purchase Order when stock falls below Reorder Point.
            </p>
          </div>
        </div>

        {isEdit && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
             <Input label="Reorder Point (Threshold)" type="number" error={errors.reorderPoint?.message} {...register('reorderPoint')} />
             <Input label="Reorder Quantity" type="number" error={errors.reorderQuantity?.message} {...register('reorderQuantity')} />
          </div>
        )}
      </Card>

      {/* NEW: Expiry Date Field */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Expiry Date" 
          type="date" 
          error={errors.expiryDate?.message} 
          {...register('expiryDate')} 
        />
        <Input label="Barcode" error={errors.barcode?.message} {...register('barcode')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input label="Location" error={errors.location?.message} {...register('location')} />
        <Input label="Image URL" error={errors.imageUrl?.message} {...register('imageUrl')} />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {isEdit ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};