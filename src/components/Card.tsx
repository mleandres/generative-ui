import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface CardProps {
  data: FlatJsonObject[];
  titleField?: string;
  fields: string[];
  dataUuid: string;
}

export const Card: React.FC<CardProps> = ({ data, titleField, fields, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '16px',
    width: '100%'
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'box-shadow 0.2s ease'
  };

  const titleStyle: React.CSSProperties = {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#1f2937',
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: '8px'
  };

  const fieldStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    padding: '4px 0'
  };

  const labelStyle: React.CSSProperties = {
    fontWeight: '500',
    color: '#6b7280',
    textTransform: 'capitalize',
    fontSize: '14px'
  };

  const valueStyle: React.CSSProperties = {
    color: '#374151',
    fontSize: '14px',
    fontWeight: '400'
  };

  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      {data.map((item, index) => (
        <div key={index} style={cardStyle}>
          {titleField && (
            <h3 style={titleStyle}>{String(item[titleField] ?? '')}</h3>
          )}
          {fields.map((field) => (
            <div key={field} style={fieldStyle}>
              <span style={labelStyle}>{field}:</span>
              <span style={valueStyle}>{String(item[field] ?? '')}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};