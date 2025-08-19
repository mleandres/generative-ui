import React from 'react';
import { DashboardData } from '../types/schema';
import { Table } from './Table';
import { Card } from './Card';
import { KeyValueList } from './KeyValueList';
import type { DashboardSchema, TableSchema, CardSchema, KeyValueListSchema } from '../types/schema';

interface DashboardProps {
  schema: DashboardSchema;
  data: DashboardData;
}

export const Dashboard: React.FC<DashboardProps> = ({ schema, data }) => {
  const containerStyle: React.CSSProperties = {
    width: '100%',
    padding: '20px',
    backgroundColor: '#f8fafc'
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '24px',
    textAlign: 'center'
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: '32px',
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)',
    border: '1px solid #e5e7eb'
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '20px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '16px',
    borderBottom: '2px solid #e5e7eb',
    paddingBottom: '8px'
  };

  const renderSectionComponent = (section: typeof schema.sections[0]) => {
    const sectionData = data[section.dataKey] || [];
    
    switch (section.component.type) {
      case 'Table':
        return (
          <Table
            data={sectionData}
            columns={(section.component as TableSchema).columns}
            dataUuid={section.component.dataUuid}
          />
        );
      
      case 'Card':
        const cardComponent = section.component as CardSchema;
        return (
          <Card
            data={sectionData}
            titleField={cardComponent.titleField}
            fields={cardComponent.fields}
            dataUuid={cardComponent.dataUuid}
          />
        );
      
      case 'KeyValueList':
        return (
          <KeyValueList
            data={sectionData}
            pairs={(section.component as KeyValueListSchema).pairs}
            dataUuid={section.component.dataUuid}
          />
        );
      
      default:
        return <div>Unknown component type</div>;
    }
  };

  return (
    <div data-uuid={schema.dataUuid} style={containerStyle}>
      {schema.title && (
        <h1 style={titleStyle}>{schema.title}</h1>
      )}
      
      {schema.sections.map((section, index) => (
        <div key={section.dataKey} style={sectionStyle}>
          <h2 style={sectionTitleStyle}>{section.title}</h2>
          {renderSectionComponent(section)}
        </div>
      ))}
    </div>
  );
};