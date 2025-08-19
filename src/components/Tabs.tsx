import React, { useState } from 'react';
import { DashboardData, TabsSchema, TableSchema, CardSchema, KeyValueListSchema, ListSchema, GridSchema } from '../types/schema';
import { Table } from './Table';
import { Card } from './Card';
import { KeyValueList } from './KeyValueList';
import { List } from './List';
import { Grid } from './Grid';

interface TabsProps {
  schema: TabsSchema;
  data: DashboardData;
}

export const Tabs: React.FC<TabsProps> = ({ schema, data }) => {
  const [activeTab, setActiveTab] = useState(0);

  const containerStyle: React.CSSProperties = {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    overflow: 'hidden'
  };

  const tabHeaderStyle: React.CSSProperties = {
    display: 'flex',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f8fafc'
  };

  const tabButtonStyle: React.CSSProperties = {
    padding: '12px 20px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    color: '#6b7280',
    borderBottom: '2px solid transparent',
    transition: 'all 0.2s ease'
  };

  const activeTabButtonStyle: React.CSSProperties = {
    ...tabButtonStyle,
    color: '#3b82f6',
    borderBottomColor: '#3b82f6',
    backgroundColor: 'white'
  };

  const tabContentStyle: React.CSSProperties = {
    padding: '20px'
  };

  const renderTabComponent = (tab: typeof schema.tabs[0]) => {
    const tabData = data[tab.dataKey] || [];
    
    switch (tab.component.type) {
      case 'Table':
        return (
          <Table
            data={tabData}
            columns={(tab.component as TableSchema).columns}
            dataUuid={tab.component.dataUuid}
          />
        );
      
      case 'Card':
        const cardComponent = tab.component as CardSchema;
        return (
          <Card
            data={tabData}
            titleField={cardComponent.titleField}
            fields={cardComponent.fields}
            dataUuid={cardComponent.dataUuid}
          />
        );
      
      case 'KeyValueList':
        return (
          <KeyValueList
            data={tabData}
            pairs={(tab.component as KeyValueListSchema).pairs}
            dataUuid={tab.component.dataUuid}
          />
        );

      case 'List':
        const listComponent = tab.component as ListSchema;
        return (
          <List
            data={tabData}
            itemField={listComponent.itemField}
            displayFields={listComponent.displayFields}
            dataUuid={listComponent.dataUuid}
          />
        );

      case 'Grid':
        const gridComponent = tab.component as GridSchema;
        return (
          <Grid
            data={tabData}
            titleField={gridComponent.titleField}
            fields={gridComponent.fields}
            dataUuid={gridComponent.dataUuid}
          />
        );
      
      default:
        return <div>Unknown component type</div>;
    }
  };

  return (
    <div data-uuid={schema.dataUuid} style={containerStyle}>
      <div style={tabHeaderStyle}>
        {schema.tabs.map((tab, index) => (
          <button
            key={index}
            style={index === activeTab ? activeTabButtonStyle : tabButtonStyle}
            onClick={() => setActiveTab(index)}
          >
            {tab.title}
          </button>
        ))}
      </div>
      
      <div style={tabContentStyle}>
        {schema.tabs[activeTab] && renderTabComponent(schema.tabs[activeTab])}
      </div>
    </div>
  );
};