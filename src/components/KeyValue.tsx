import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface KeyValueProps {
  data: FlatJsonObject;
  keyLabel: string;
  valueField: string;
  dataUuid: string;
}

export const KeyValue: React.FC<KeyValueProps> = ({ data, keyLabel, valueField, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    padding: '4px 0'
  };

  const labelStyle: React.CSSProperties = {
    fontWeight: '500',
    color: '#6b7280',
    fontSize: '14px'
  };

  const valueStyle: React.CSSProperties = {
    color: '#374151',
    fontSize: '14px',
    fontWeight: '400'
  };

  const value = data[valueField];
  
  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      <span style={labelStyle}>{keyLabel}:</span>
      <span style={valueStyle}>{String(value ?? '')}</span>
    </div>
  );
};