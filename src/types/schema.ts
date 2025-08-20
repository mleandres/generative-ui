// Atomic data components display individual data elements
export type AtomicComponentType = 'Text' | 'KeyValue';

// Data components display structured data collections
export type DataComponentType = 'Table' | 'Card' | 'List';

// Layout components organize other components
export type LayoutComponentType = 'Grid' | 'Tabs';

export type ComponentType = AtomicComponentType | DataComponentType | LayoutComponentType;

export interface BaseComponentSchema {
  type: ComponentType;
  dataUuid: string;
}

export interface BaseAtomicComponentSchema extends BaseComponentSchema {
  type: AtomicComponentType;
}

export interface BaseDataComponentSchema extends BaseComponentSchema {
  type: DataComponentType;
}

export interface BaseLayoutComponentSchema extends BaseComponentSchema {
  type: LayoutComponentType;
}

// Atomic component schemas
export interface TextSchema extends BaseAtomicComponentSchema {
  type: 'Text';
  field: string;
}

export interface KeyValueSchema extends BaseAtomicComponentSchema {
  type: 'KeyValue';
  key: string;
  valueField: string;
}

// Atomic component schemas union
export type AtomicComponentSchema = TextSchema | KeyValueSchema;

export interface TableSchema extends BaseDataComponentSchema {
  type: 'Table';
  columns: string[];
}

export interface CardSchema extends BaseDataComponentSchema {
  type: 'Card';
  titleField?: string;
  components: AtomicComponentSchema[];
}

export interface ListSchema extends BaseDataComponentSchema {
  type: 'List';
  components: AtomicComponentSchema[];
}

// Data component schemas union
export type DataComponentSchema = TableSchema | CardSchema | ListSchema;

export interface GridSchema extends BaseLayoutComponentSchema {
  type: 'Grid';
  columns?: number;
  components: DataComponentSchema[];
}

export interface TabSection {
  title: string;
  dataKey: string;
  component: DataComponentSchema | GridSchema;
}

export interface TabsSchema extends BaseLayoutComponentSchema {
  type: 'Tabs';
  tabs: TabSection[];
}

// Layout component schemas union
export type LayoutComponentSchema = GridSchema | TabsSchema;

// All component schemas union
export type ComponentSchema = AtomicComponentSchema | DataComponentSchema | LayoutComponentSchema;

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