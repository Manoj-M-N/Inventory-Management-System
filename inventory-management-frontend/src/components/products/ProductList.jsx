import React from 'react';
import { Table } from '../common/Table';
import { Edit, Trash2, Bot } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers'; // Ensure this is imported

export const ProductList = ({ products, onEdit, onDelete, isAdmin, loading }) => {
  const columns = [
    { title: 'SKU', dataIndex: 'sku', key: 'sku' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { 
      title: 'Auto', 
      key: 'auto',
      render: (_, row) => (
        row.autoReorderEnabled ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800" title="Auto-Reorder Active">
            <Bot className="w-3 h-3 mr-1" /> On
          </span>
        ) : (
          <span className="text-xs text-gray-400">Off</span>
        )
      )
    },
    { title: 'Category', dataIndex: 'categoryName', key: 'category', render: v => v || '-' },
    { title: 'Location', dataIndex: 'location', key: 'location', render: v => v || '-' },
    { 
      title: 'Price', 
      dataIndex: 'unitPrice', 
      key: 'price', 
      render: v => formatCurrency(v) // <--- CHANGED: Uses formatCurrency (₹)
    },
    { 
      title: 'Stock', 
      dataIndex: 'quantityOnHand', 
      key: 'stock', 
      render: (v, row) => (
        <span className={row.isLowStock ? 'text-red-600 font-bold' : 'text-green-600'}>
          {v}
        </span>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, row) => (
        <div className="flex gap-2">
          <button onClick={() => onEdit(row)} className="p-1 text-gray-600 hover:text-blue-600"><Edit className="w-4 h-4" /></button>
          {isAdmin && (
            <button onClick={() => onDelete(row.id)} className="p-1 text-gray-600 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
          )}
        </div>
      )
    }
  ];

  return <Table columns={columns} data={products} loading={loading} emptyMessage="No products found" />;
};