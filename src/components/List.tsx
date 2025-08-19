import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface ListProps {
  data: FlatJsonObject[];
  itemField: string;
  displayFields: string[];
  dataUuid: string;
}

export const List: React.FC<ListProps> = ({ data, itemField, displayFields, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  };

  const listStyle: React.CSSProperties = {
    margin: 0,
    padding: 0,
    listStyle: 'none'
  };

  const itemStyle: React.CSSProperties = {
    padding: '12px 0',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  };

  const primaryStyle: React.CSSProperties = {
    fontWeight: '500',
    color: '#1f2937',
    fontSize: '14px'
  };

  const secondaryStyle: React.CSSProperties = {
    color: '#6b7280',
    fontSize: '12px',
    display: 'flex',
    gap: '12px'
  };

  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      <ul style={listStyle}>
        {data.map((item, index) => (
          <li 
            key={index} 
            style={{
              ...itemStyle,
              borderBottom: index === data.length - 1 ? 'none' : '1px solid #f3f4f6'
            }}
          >
            <span style={primaryStyle}>
              {String(item[itemField] ?? '')}
            </span>
            
            {displayFields.length > 0 && (
              <div style={secondaryStyle}>
                {displayFields.map(field => (
                  <span key={field}>
                    {String(item[field] ?? '')}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};