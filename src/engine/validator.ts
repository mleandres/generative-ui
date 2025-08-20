import { DOMParser } from '@xmldom/xmldom';
import {
  ValidationResult,
  ComponentType,
  AtomicComponentSchema,
  TextSchema,
  KeyValueSchema,
  TableSchema,
  CardSchema,
  ListSchema,
  GridSchema,
  TabsSchema,
  TabSection
} from '../types/schema';

export function parseSchema(xmlString: string): ValidationResult {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    // Check for parse errors differently in xmldom
    if (!doc || !doc.documentElement) {
      return {
        success: false,
        errors: [{ message: 'Invalid XML format' }]
      };
    }

    const componentElement = doc.documentElement;
    if (!componentElement) {
      return {
        success: false,
        errors: [{ message: 'No root component element found' }]
      };
    }

    const type = componentElement.tagName as ComponentType;
    const dataUuid = componentElement.getAttribute('data-uuid');

    if (!dataUuid) {
      return {
        success: false,
        errors: [{ message: 'Missing data-uuid attribute' }]
      };
    }

    switch (type) {
      case 'Text':
        return validateTextSchema(componentElement, dataUuid);
      case 'KeyValue':
        return validateKeyValueSchema(componentElement, dataUuid);
      case 'Table':
        return validateTableSchema(componentElement, dataUuid);
      case 'Card':
        return validateCardSchema(componentElement, dataUuid);
      case 'List':
        return validateListSchema(componentElement, dataUuid);
      case 'Grid':
        return validateGridSchema(componentElement, dataUuid);
      case 'Tabs':
        return validateTabsSchema(componentElement, dataUuid);
      default:
        return {
          success: false,
          errors: [{ message: `Unknown component type: ${type}` }]
        };
    }
  } catch (error) {
    return {
      success: false,
      errors: [{ message: `Parse error: ${error instanceof Error ? error.message : 'Unknown error'}` }]
    };
  }
}

function validateTextSchema(element: Element, dataUuid: string): ValidationResult {
  const field = element.textContent?.trim();
  if (!field) {
    return {
      success: false,
      errors: [{ message: 'Text component must have field content' }]
    };
  }

  const schema: TextSchema = {
    type: 'Text',
    dataUuid,
    field
  };

  return {
    success: true,
    schema
  };
}

function validateKeyValueSchema(element: Element, dataUuid: string): ValidationResult {
  const key = element.getAttribute('key');
  const valueField = element.getAttribute('value-field');
  
  if (!key || !valueField) {
    return {
      success: false,
      errors: [{ message: 'KeyValue component missing key or value-field attribute' }]
    };
  }

  const schema: KeyValueSchema = {
    type: 'KeyValue',
    dataUuid,
    key,
    valueField
  };

  return {
    success: true,
    schema
  };
}

function validateTableSchema(element: Element, dataUuid: string): ValidationResult {
  const columnsElement = element.getElementsByTagName('columns')[0];
  if (!columnsElement) {
    return {
      success: false,
      errors: [{ message: 'Table missing columns element' }]
    };
  }

  const columnElements = columnsElement.getElementsByTagName('column');
  if (columnElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Table must have at least one column' }]
    };
  }

  const columns = Array.from(columnElements).map(col => col.textContent?.trim() || '');
  
  const schema: TableSchema = {
    type: 'Table',
    dataUuid,
    columns
  };

  return {
    success: true,
    schema
  };
}

function validateCardSchema(element: Element, dataUuid: string): ValidationResult {
  const titleField = element.getAttribute('title-field') || undefined;
  const components: AtomicComponentSchema[] = [];

  // Find atomic components within the card
  for (let i = 0; i < element.childNodes.length; i++) {
    const node = element.childNodes[i];
    if (node.nodeType === 1) { // Element node
      const childElement = node as Element;
      const componentType = childElement.tagName;
      const componentDataUuid = childElement.getAttribute('data-uuid') || `${dataUuid}-${componentType}-${i}`;
      
      let componentValidation: ValidationResult;
      switch (componentType) {
        case 'Text':
          componentValidation = validateTextSchema(childElement, componentDataUuid);
          break;
        case 'KeyValue':
          componentValidation = validateKeyValueSchema(childElement, componentDataUuid);
          break;
        default:
          return {
            success: false,
            errors: [{ message: `Card can only contain Text or KeyValue components, found: ${componentType}` }]
          };
      }

      if (!componentValidation.success || !componentValidation.schema) {
        return {
          success: false,
          errors: componentValidation.errors || [{ message: `Invalid component in Card: ${componentType}` }]
        };
      }

      components.push(componentValidation.schema as AtomicComponentSchema);
    }
  }

  if (components.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Card must contain at least one atomic component' }]
    };
  }

  const schema: CardSchema = {
    type: 'Card',
    dataUuid,
    titleField,
    components
  };

  return {
    success: true,
    schema
  };
}

function validateListSchema(element: Element, dataUuid: string): ValidationResult {
  const components: AtomicComponentSchema[] = [];

  // Find atomic components within the list
  for (let i = 0; i < element.childNodes.length; i++) {
    const node = element.childNodes[i];
    if (node.nodeType === 1) { // Element node
      const childElement = node as Element;
      const componentType = childElement.tagName;
      const componentDataUuid = childElement.getAttribute('data-uuid') || `${dataUuid}-${componentType}-${i}`;
      
      let componentValidation: ValidationResult;
      switch (componentType) {
        case 'Text':
          componentValidation = validateTextSchema(childElement, componentDataUuid);
          break;
        case 'KeyValue':
          componentValidation = validateKeyValueSchema(childElement, componentDataUuid);
          break;
        default:
          return {
            success: false,
            errors: [{ message: `List can only contain Text or KeyValue components, found: ${componentType}` }]
          };
      }

      if (!componentValidation.success || !componentValidation.schema) {
        return {
          success: false,
          errors: componentValidation.errors || [{ message: `Invalid component in List: ${componentType}` }]
        };
      }

      components.push(componentValidation.schema as AtomicComponentSchema);
    }
  }

  if (components.length === 0) {
    return {
      success: false,
      errors: [{ message: 'List must contain at least one atomic component' }]
    };
  }

  const schema: ListSchema = {
    type: 'List',
    dataUuid,
    components
  };

  return {
    success: true,
    schema
  };
}

function validateGridSchema(element: Element, dataUuid: string): ValidationResult {
  const columns = element.getAttribute('columns');
  const columnsNumber = columns ? parseInt(columns, 10) : undefined;

  // Find child components within the grid
  const components: any[] = [];
  
  // Grid should contain data components as children
  for (let i = 0; i < element.childNodes.length; i++) {
    const node = element.childNodes[i];
    if (node.nodeType === 1) { // Element node
      const childElement = node as Element;
      const componentType = childElement.tagName as ComponentType;
      const componentDataUuid = childElement.getAttribute('data-uuid') || `${dataUuid}-component-${i}`;
      
      // Validate child component (should be data components)
      let componentValidation: ValidationResult;
      switch (componentType) {
        case 'Table':
          componentValidation = validateTableSchema(childElement, componentDataUuid);
          break;
        case 'Card':
          componentValidation = validateCardSchema(childElement, componentDataUuid);
          break;
        case 'List':
          componentValidation = validateListSchema(childElement, componentDataUuid);
          break;
        default:
          return {
            success: false,
            errors: [{ message: `Grid can only contain data components, found: ${componentType}` }]
          };
      }

      if (!componentValidation.success || !componentValidation.schema) {
        return {
          success: false,
          errors: componentValidation.errors || [{ message: `Invalid component in Grid: ${componentType}` }]
        };
      }

      components.push(componentValidation.schema);
    }
  }

  if (components.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Grid must contain at least one data component' }]
    };
  }

  const schema: GridSchema = {
    type: 'Grid',
    dataUuid,
    columns: columnsNumber,
    components
  };

  return {
    success: true,
    schema
  };
}

function validateTabsSchema(element: Element, dataUuid: string): ValidationResult {
  const tabElements = element.getElementsByTagName('tab');
  if (tabElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Tabs must have at least one tab' }]
    };
  }

  const tabs: TabSection[] = [];
  
  for (const tabElement of Array.from(tabElements)) {
    const title = tabElement.getAttribute('title');
    const dataKey = tabElement.getAttribute('data-key');
    
    if (!title || !dataKey) {
      return {
        success: false,
        errors: [{ message: 'Tab missing title or data-key attribute' }]
      };
    }

    // Find the first child element (ignoring text nodes)
    let componentElement: Element | null = null;
    for (let i = 0; i < tabElement.childNodes.length; i++) {
      const node = tabElement.childNodes[i];
      if (node.nodeType === 1) { // Element node
        componentElement = node as Element;
        break;
      }
    }
    
    if (!componentElement) {
      return {
        success: false,
        errors: [{ message: `Tab "${title}" missing component element` }]
      };
    }

    const componentType = componentElement.tagName as ComponentType;
    const componentDataUuid = componentElement.getAttribute('data-uuid') || `${dataUuid}-${dataKey}`;
    
    let componentValidation: ValidationResult;
    switch (componentType) {
      case 'Table':
        componentValidation = validateTableSchema(componentElement, componentDataUuid);
        break;
      case 'Card':
        componentValidation = validateCardSchema(componentElement, componentDataUuid);
        break;
      case 'List':
        componentValidation = validateListSchema(componentElement, componentDataUuid);
        break;
      case 'Grid':
        componentValidation = validateGridSchema(componentElement, componentDataUuid);
        break;
      default:
        return {
          success: false,
          errors: [{ message: `Unknown component type in tab "${title}": ${componentType}` }]
        };
    }

    if (!componentValidation.success || !componentValidation.schema) {
      return {
        success: false,
        errors: componentValidation.errors || [{ message: `Invalid component in tab "${title}"` }]
      };
    }

    tabs.push({
      title,
      dataKey,
      component: componentValidation.schema as TableSchema | CardSchema | ListSchema | GridSchema
    });
  }

  const schema: TabsSchema = {
    type: 'Tabs',
    dataUuid,
    tabs
  };

  return {
    success: true,
    schema
  };
}

