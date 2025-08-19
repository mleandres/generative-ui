import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface TableProps {
  data: FlatJsonObject[];
  columns: string[];
  dataUuid: string;
}

export const Table: React.FC<TableProps> = ({ data, columns, dataUuid }) => {
  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
    backgroundColor: 'white',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    borderRadius: '6px',
    overflow: 'hidden'
  };

  const headerStyle: React.CSSProperties = {
    backgroundColor: '#f8fafc',
    fontWeight: '600',
    color: '#374151',
    textAlign: 'left',
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    textTransform: 'capitalize'
  };

  const cellStyle: React.CSSProperties = {
    padding: '12px 16px',
    borderBottom: '1px solid #f3f4f6',
    color: '#4b5563'
  };

  return (
    <table data-uuid={dataUuid} style={tableStyle}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} style={headerStyle}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => (
          <tr key={index} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb' }}>
            {columns.map((column) => (
              <td key={column} style={cellStyle}>{String(row[column] ?? '')}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};