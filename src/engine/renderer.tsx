import React from 'react';
import { ComponentSchema, FlatJsonObject, DashboardData } from '../types/schema';
import { Table, Card, KeyValueList, Dashboard } from '../components';

interface RenderComponentProps {
  schema: ComponentSchema;
  data: FlatJsonObject[] | DashboardData;
}

export function renderComponent({ schema, data }: RenderComponentProps): React.ReactElement {
  switch (schema.type) {
    case 'Table':
      return (
        <Table
          data={data as FlatJsonObject[]}
          columns={schema.columns}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'Card':
      return (
        <Card
          data={data as FlatJsonObject[]}
          titleField={schema.titleField}
          fields={schema.fields}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'KeyValueList':
      return (
        <KeyValueList
          data={data as FlatJsonObject[]}
          pairs={schema.pairs}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'Dashboard':
      return (
        <Dashboard
          schema={schema}
          data={data as DashboardData}
        />
      );
    
    default:
      throw new Error(`Unknown component type: ${(schema as any).type}`);
  }
}