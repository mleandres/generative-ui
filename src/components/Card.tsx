import React from 'react';
import { FlatJsonObject, AtomicComponentSchema } from '../types/schema';
import { Text } from './Text';
import { KeyValue } from './KeyValue';

interface CardProps {
  data: FlatJsonObject[];
  titleField?: string;
  components: AtomicComponentSchema[];
  dataUuid: string;
}

export const Card: React.FC<CardProps> = ({ data, titleField, components, dataUuid }) => {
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
      {data.map((item, index) => (
        <div key={index} style={cardStyle}>
          {titleField && (
            <h3 style={titleStyle}>{String(item[titleField] ?? '')}</h3>
          )}
          {components.map((component, componentIndex) => 
            renderAtomicComponent(component, item, componentIndex)
          )}
        </div>
      ))}
    </div>
  );
};