import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface TextProps {
  data: FlatJsonObject;
  field: string;
  dataUuid: string;
}

export const Text: React.FC<TextProps> = ({ data, field, dataUuid }) => {
  const textStyle: React.CSSProperties = {
    color: '#374151',
    fontSize: '14px',
    fontWeight: '400',
    marginBottom: '8px',
    padding: '4px 0'
  };

  const value = data[field];
  
  return (
    <div data-uuid={dataUuid} style={textStyle}>
      {String(value ?? '')}
    </div>
  );
};