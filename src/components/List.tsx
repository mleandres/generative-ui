import React from 'react';
import { FlatJsonObject, AtomicComponentSchema } from '../types/schema';
import { Text } from './Text';
import { KeyValue } from './KeyValue';

interface ListProps {
  data: FlatJsonObject[];
  components: AtomicComponentSchema[];
  dataUuid: string;
}

export const List: React.FC<ListProps> = ({ data, components, dataUuid }) => {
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


  const renderAtomicComponent = (component: AtomicComponentSchema, item: FlatJsonObject, index: number) => {
    switch (component.type) {
      case 'Text':
        return (
          <Text
            key={`${component.dataUuid}-${index}`}
            data={item}
            field={component.field}
            dataUuid={component.dataUuid}
          />
        );
      case 'KeyValue':
        return (
          <KeyValue
            key={`${component.dataUuid}-${index}`}
            data={item}
            keyLabel={component.key}
            valueField={component.valueField}
            dataUuid={component.dataUuid}
          />
        );
      default:
        return null;
    }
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
            <div style={{ width: '100%' }}>
              {components.map((component, componentIndex) => 
                renderAtomicComponent(component, item, componentIndex)
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};