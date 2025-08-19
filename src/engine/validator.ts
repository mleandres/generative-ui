import { DOMParser } from '@xmldom/xmldom';
import { 
  ComponentSchema, 
  ValidationResult, 
  ValidationError, 
  ComponentType,
  TableSchema,
  CardSchema,
  KeyValueListSchema,
  ListSchema,
  GridSchema,
  TabsSchema,
  DashboardSchema,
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
      case 'Table':
        return validateTableSchema(componentElement, dataUuid);
      case 'Card':
        return validateCardSchema(componentElement, dataUuid);
      case 'KeyValueList':
        return validateKeyValueListSchema(componentElement, dataUuid);
      case 'List':
        return validateListSchema(componentElement, dataUuid);
      case 'Grid':
        return validateGridSchema(componentElement, dataUuid);
      case 'Tabs':
        return validateTabsSchema(componentElement, dataUuid);
      case 'Dashboard':
        return validateDashboardSchema(componentElement, dataUuid);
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
  const fieldsElement = element.getElementsByTagName('fields')[0];
  if (!fieldsElement) {
    return {
      success: false,
      errors: [{ message: 'Card missing fields element' }]
    };
  }

  const fieldElements = fieldsElement.getElementsByTagName('field');
  if (fieldElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Card must have at least one field' }]
    };
  }

  const fields = Array.from(fieldElements).map(field => field.textContent?.trim() || '');
  const titleField = element.getAttribute('title-field') || undefined;

  const schema: CardSchema = {
    type: 'Card',
    dataUuid,
    titleField,
    fields
  };

  return {
    success: true,
    schema
  };
}

function validateKeyValueListSchema(element: Element, dataUuid: string): ValidationResult {
  const pairsElement = element.getElementsByTagName('pairs')[0];
  if (!pairsElement) {
    return {
      success: false,
      errors: [{ message: 'KeyValueList missing pairs element' }]
    };
  }

  const pairElements = pairsElement.getElementsByTagName('pair');
  if (pairElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'KeyValueList must have at least one pair' }]
    };
  }

  const pairs = Array.from(pairElements).map(pair => {
    const key = pair.getAttribute('key');
    const valueField = pair.getAttribute('value-field');
    
    if (!key || !valueField) {
      throw new Error('Pair missing key or value-field attribute');
    }
    
    return { key, valueField };
  });

  const schema: KeyValueListSchema = {
    type: 'KeyValueList',
    dataUuid,
    pairs
  };

  return {
    success: true,
    schema
  };
}

function validateListSchema(element: Element, dataUuid: string): ValidationResult {
  const itemField = element.getAttribute('item-field');
  if (!itemField) {
    return {
      success: false,
      errors: [{ message: 'List missing item-field attribute' }]
    };
  }

  const displayElement = element.getElementsByTagName('display')[0];
  if (!displayElement) {
    return {
      success: false,
      errors: [{ message: 'List missing display element' }]
    };
  }

  const fieldElements = displayElement.getElementsByTagName('field');
  const displayFields = Array.from(fieldElements).map(field => field.textContent?.trim() || '');

  const schema: ListSchema = {
    type: 'List',
    dataUuid,
    itemField,
    displayFields
  };

  return {
    success: true,
    schema
  };
}

function validateGridSchema(element: Element, dataUuid: string): ValidationResult {
  const fieldsElement = element.getElementsByTagName('fields')[0];
  if (!fieldsElement) {
    return {
      success: false,
      errors: [{ message: 'Grid missing fields element' }]
    };
  }

  const fieldElements = fieldsElement.getElementsByTagName('field');
  if (fieldElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Grid must have at least one field' }]
    };
  }

  const fields = Array.from(fieldElements).map(field => field.textContent?.trim() || '');
  const titleField = element.getAttribute('title-field') || undefined;

  const schema: GridSchema = {
    type: 'Grid',
    dataUuid,
    titleField,
    fields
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
      case 'KeyValueList':
        componentValidation = validateKeyValueListSchema(componentElement, componentDataUuid);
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
      component: componentValidation.schema as TableSchema | CardSchema | KeyValueListSchema | ListSchema | GridSchema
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

function validateDashboardSchema(element: Element, dataUuid: string): ValidationResult {
  const title = element.getAttribute('title') || undefined;
  const sectionsElement = element.getElementsByTagName('sections')[0];
  
  if (!sectionsElement) {
    return {
      success: false,
      errors: [{ message: 'Dashboard missing sections element' }]
    };
  }

  const sectionElements = sectionsElement.getElementsByTagName('section');
  if (sectionElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Dashboard must have at least one section' }]
    };
  }

  const sections: any[] = [];
  
  for (const sectionElement of Array.from(sectionElements)) {
    const sectionTitle = sectionElement.getAttribute('title');
    const dataKey = sectionElement.getAttribute('data-key');
    
    if (!sectionTitle || !dataKey) {
      return {
        success: false,
        errors: [{ message: 'Section missing title or data-key attribute' }]
      };
    }

    // Find the first child element (ignoring text nodes)
    let componentElement: Element | null = null;
    for (let i = 0; i < sectionElement.childNodes.length; i++) {
      const node = sectionElement.childNodes[i];
      if (node.nodeType === 1) { // Element node
        componentElement = node as Element;
        break;
      }
    }
    
    if (!componentElement) {
      return {
        success: false,
        errors: [{ message: `Section "${sectionTitle}" missing component element` }]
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
      case 'KeyValueList':
        componentValidation = validateKeyValueListSchema(componentElement, componentDataUuid);
        break;
      case 'List':
        componentValidation = validateListSchema(componentElement, componentDataUuid);
        break;
      case 'Grid':
        componentValidation = validateGridSchema(componentElement, componentDataUuid);
        break;
      case 'Tabs':
        componentValidation = validateTabsSchema(componentElement, componentDataUuid);
        break;
      default:
        return {
          success: false,
          errors: [{ message: `Unknown component type in section "${sectionTitle}": ${componentType}` }]
        };
    }

    if (!componentValidation.success || !componentValidation.schema) {
      return {
        success: false,
        errors: componentValidation.errors || [{ message: `Invalid component in section "${sectionTitle}"` }]
      };
    }

    sections.push({
      title: sectionTitle,
      dataKey,
      component: componentValidation.schema
    });
  }

  const schema: DashboardSchema = {
    type: 'Dashboard',
    dataUuid,
    title,
    sections
  };

  return {
    success: true,
    schema
  };
}