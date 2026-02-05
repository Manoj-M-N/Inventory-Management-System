import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../api/productApi';
import { Card } from '../components/common/Card';
import { Table } from '../components/common/Table';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ProductForm } from '../components/products/ProductForm'; // Assumed exists
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';

export const ProductsPage = () => {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['products', page],
    queryFn: () => productApi.getAll(page, 20),
  });

  const deleteMutation = useMutation({
    mutationFn: productApi.delete,
    onSuccess: () => {
      toast.success('Deleted');
      qc.invalidateQueries({ queryKey: ['products'] });
    },
  });

  const columns = [
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Stock', dataIndex: 'quantityOnHand', key: 'stock' },
    { title: 'Price', dataIndex: 'unitPrice', key: 'price', render: v => `₹${v}` },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, row) => (
        <div className="flex gap-2">
          <button onClick={() => { setSelected(row); setShowModal(true); }}><Edit className="w-4 h-4" /></button>
          <button className="text-red-600" onClick={() => deleteMutation.mutate(row.id)}><Trash2 className="w-4 h-4" /></button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        <Button onClick={() => { setSelected(null); setShowModal(true); }}><Plus className="w-4 h-4 mr-2" />Add</Button>
      </div>
      <Card padding={false}>
        <Table columns={columns} data={data?.data?.content} loading={isLoading} />
      </Card>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selected ? 'Edit' : 'Add'}>
        <ProductForm product={selected} onSuccess={() => { setShowModal(false); qc.invalidateQueries({ queryKey: ['products'] }); }} onCancel={() => setShowModal(false)} />
      </Modal>
    </div>
  );
};