import React from 'react';
import { Table } from '../common/Table';
import { Eye } from 'lucide-react';

export const PurchaseOrderList = ({ orders, onView, loading }) => {
  const columns = [
    { title: 'PO #', dataIndex: 'orderNumber', key: 'orderNumber' },
    { title: 'Supplier', dataIndex: 'supplier', key: 'supplier', render: s => s?.name || '-' },
    { title: 'Date', dataIndex: 'orderDate', key: 'orderDate', render: d => new Date(d).toLocaleDateString() },
    { title: 'Status', dataIndex: 'status', key: 'status' },
    { title: 'Total', dataIndex: 'totalAmount', key: 'total', render: v => `$${Number(v).toFixed(2)}` },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, row) => (
        <button onClick={() => onView(row.id)} className="p-1.5 hover:bg-gray-100 rounded text-blue-600">
          <Eye className="w-4 h-4" />
        </button>
      )
    }
  ];

  return <Table columns={columns} data={orders} loading={loading} emptyMessage="No purchase orders found" />;
};