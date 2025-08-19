import React from 'react';
import { FlatJsonObject } from '../types/schema';

interface KeyValueListProps {
  data: FlatJsonObject[];
  pairs: Array<{
    key: string;
    valueField: string;
  }>;
  dataUuid: string;
}

export const KeyValueList: React.FC<KeyValueListProps> = ({ data, pairs, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    width: '100%'
  };

  const itemStyle: React.CSSProperties = {
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
  };

  const listStyle: React.CSSProperties = {
    margin: 0,
    padding: 0
  };

  const pairStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 0',
    borderBottom: '1px solid #f3f4f6'
  };

  const keyStyle: React.CSSProperties = {
    fontWeight: '600',
    color: '#374151',
    fontSize: '14px',
    minWidth: '140px',
    textAlign: 'left'
  };

  const valueStyle: React.CSSProperties = {
    color: '#6b7280',
    fontSize: '14px',
    textAlign: 'right',
    flex: 1,
    marginLeft: '16px'
  };

  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      {data.map((item, index) => (
        <div key={index} style={itemStyle}>
          <dl style={listStyle}>
            {pairs.map(({ key, valueField }, pairIndex) => (
              <div 
                key={valueField} 
                style={{
                  ...pairStyle,
                  borderBottom: pairIndex === pairs.length - 1 ? 'none' : '1px solid #f3f4f6'
                }}
              >
                <dt style={keyStyle}>{key}</dt>
                <dd style={valueStyle}>
                  {String(item[valueField] ?? '')}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
};