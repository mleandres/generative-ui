import React from 'react';
import { ComponentSchema, FlatJsonObject } from '../types/schema';
import { Text, KeyValue, Table, Card, List, Grid, Tabs } from '../components';

interface RenderComponentProps {
  schema: ComponentSchema;
  data: FlatJsonObject[] | Record<string, FlatJsonObject[]>;
}

export function renderComponent({ schema, data }: RenderComponentProps): React.ReactElement {
  switch (schema.type) {
    case 'Text':
      return (
        <Text
          data={(data as FlatJsonObject[])[0] || {}}
          field={schema.field}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'KeyValue':
      return (
        <KeyValue
          data={(data as FlatJsonObject[])[0] || {}}
          keyLabel={schema.key}
          valueField={schema.valueField}
          dataUuid={schema.dataUuid}
        />
      );
    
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
          components={schema.components}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'List':
      return (
        <List
          data={data as FlatJsonObject[]}
          components={schema.components}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'Grid':
      return (
        <Grid
          data={data as FlatJsonObject[]}
          columns={schema.columns}
          components={schema.components}
          dataUuid={schema.dataUuid}
        />
      );
    
    case 'Tabs':
      return (
        <Tabs
          schema={schema}
          data={data as Record<string, FlatJsonObject[]>}
        />
      );
    
    default:
      throw new Error(`Unknown component type: ${(schema as any).type}`);
  }
}