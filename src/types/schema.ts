export type ComponentType = 'Table' | 'Card' | 'KeyValueList' | 'List' | 'Grid' | 'Tabs' | 'Dashboard';

export interface BaseComponentSchema {
  type: ComponentType;
  dataUuid: string;
}

export interface TableSchema extends BaseComponentSchema {
  type: 'Table';
  columns: string[];
}

export interface CardSchema extends BaseComponentSchema {
  type: 'Card';
  titleField?: string;
  fields: string[];
}

export interface KeyValueListSchema extends BaseComponentSchema {
  type: 'KeyValueList';
  pairs: Array<{
    key: string;
    valueField: string;
  }>;
}

export interface ListSchema extends BaseComponentSchema {
  type: 'List';
  itemField: string;
  displayFields: string[];
}

export interface GridSchema extends BaseComponentSchema {
  type: 'Grid';
  titleField?: string;
  fields: string[];
}

export interface TabSection {
  title: string;
  dataKey: string;
  component: TableSchema | CardSchema | KeyValueListSchema | ListSchema | GridSchema;
}

export interface TabsSchema extends BaseComponentSchema {
  type: 'Tabs';
  tabs: TabSection[];
}

export interface DashboardSection {
  title: string;
  dataKey: string;
  component: TableSchema | CardSchema | KeyValueListSchema | ListSchema | GridSchema | TabsSchema;
}

export interface DashboardSchema extends BaseComponentSchema {
  type: 'Dashboard';
  title?: string;
  sections: DashboardSection[];
}

export type ComponentSchema = TableSchema | CardSchema | KeyValueListSchema | ListSchema | GridSchema | TabsSchema | DashboardSchema;

export interface GenerativeUISchema {
  component: ComponentSchema;
}

export interface ValidationError {
  message: string;
  path?: string;
}

export interface ValidationResult {
  success: boolean;
  schema?: ComponentSchema;
  errors?: ValidationError[];
}

export type FlatJsonObject = Record<string, string | number | boolean | null>;

export type DashboardData = Record<string, FlatJsonObject[]>;