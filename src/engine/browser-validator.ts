import { 
  ComponentSchema, 
  ValidationResult, 
  ValidationError, 
  ComponentType,
  TableSchema,
  CardSchema,
  KeyValueListSchema,
  DashboardSchema,
  DashboardSection
} from '../types/schema';

export function parseSchema(xmlString: string): ValidationResult {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    // Check for parse errors in browser DOMParser
    const errorNode = doc.querySelector('parsererror');
    if (errorNode) {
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
  const columnsElement = element.querySelector('columns');
  if (!columnsElement) {
    return {
      success: false,
      errors: [{ message: 'Table missing columns element' }]
    };
  }

  const columnElements = columnsElement.querySelectorAll('column');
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
  const fieldsElement = element.querySelector('fields');
  if (!fieldsElement) {
    return {
      success: false,
      errors: [{ message: 'Card missing fields element' }]
    };
  }

  const fieldElements = fieldsElement.querySelectorAll('field');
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
  const pairsElement = element.querySelector('pairs');
  if (!pairsElement) {
    return {
      success: false,
      errors: [{ message: 'KeyValueList missing pairs element' }]
    };
  }

  const pairElements = pairsElement.querySelectorAll('pair');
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

function validateDashboardSchema(element: Element, dataUuid: string): ValidationResult {
  const title = element.getAttribute('title') || undefined;
  const sectionsElement = element.querySelector('sections');
  
  if (!sectionsElement) {
    return {
      success: false,
      errors: [{ message: 'Dashboard missing sections element' }]
    };
  }

  const sectionElements = sectionsElement.querySelectorAll('section');
  if (sectionElements.length === 0) {
    return {
      success: false,
      errors: [{ message: 'Dashboard must have at least one section' }]
    };
  }

  const sections: DashboardSection[] = [];
  
  for (const sectionElement of Array.from(sectionElements)) {
    const sectionTitle = sectionElement.getAttribute('title');
    const dataKey = sectionElement.getAttribute('data-key');
    
    if (!sectionTitle || !dataKey) {
      return {
        success: false,
        errors: [{ message: 'Section missing title or data-key attribute' }]
      };
    }

    const componentElement = sectionElement.children[0];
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
      component: componentValidation.schema as TableSchema | CardSchema | KeyValueListSchema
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