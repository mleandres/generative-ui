import React from 'react';
import { FlatJsonObject, DataComponentSchema } from '../types/schema';
import { Card } from './Card';
import { List } from './List';
import { Table } from './Table';

interface GridProps {
  data: FlatJsonObject[];
  columns?: number;
  components: DataComponentSchema[];
  dataUuid: string;
}

export const Grid: React.FC<GridProps> = ({ data, columns = 2, components, dataUuid }) => {
  const containerStyle: React.CSSProperties = {
    width: '100%',
    padding: '20px',
    backgroundColor: '#f8fafc'
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: '16px',
    width: '100%'
  };


  const renderDataComponent = (component: DataComponentSchema, index: number) => {
    switch (component.type) {
      case 'Card':
        return (
          <Card
            key={`${component.dataUuid}-${index}`}
            data={data}
            titleField={component.titleField}
            components={component.components}
            dataUuid={component.dataUuid}
          />
        );
      case 'List':
        return (
          <List
            key={`${component.dataUuid}-${index}`}
            data={data}
            components={component.components}
            dataUuid={component.dataUuid}
          />
        );
      case 'Table':
        return (
          <Table
            key={`${component.dataUuid}-${index}`}
            data={data}
            columns={component.columns}
            dataUuid={component.dataUuid}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div data-uuid={dataUuid} style={containerStyle}>
      <div style={gridStyle}>
        {components.map((component, index) => 
          renderDataComponent(component, index)
        )}
      </div>
    </div>
  );
};