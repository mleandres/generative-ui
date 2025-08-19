import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface GridProps {
  data: FlatJsonObject[];
  titleField?: string;
  fields: string[];
  dataUuid: string;
}

export const Grid: React.FC<GridProps> = ({ data, titleField, fields, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    width: '100%',
    padding: '20px',
    backgroundColor: '#f8fafc'
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '16px',
    width: '100%'
  };

  const itemStyle: React.CSSProperties = {
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    cursor: 'pointer'
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '8px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  };

  const fieldStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#6b7280',
    marginBottom: '4px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  };

  const handleItemHover = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'translateY(-2px)';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  };

  const handleItemLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
  };

  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      <div style={gridStyle}>
        {data.map((item, index) => (
          <div 
            key={index} 
            style={itemStyle}
            onMouseEnter={handleItemHover}
            onMouseLeave={handleItemLeave}
          >
            {titleField && (
              <div style={titleStyle}>
                {String(item[titleField] ?? '')}
              </div>
            )}
            
            {fields.map(field => (
              <div key={field} style={fieldStyle}>
                <strong>{field}:</strong> {String(item[field] ?? '')}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};