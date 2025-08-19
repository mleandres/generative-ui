import { FlatJsonObject, DashboardData } from '../types/schema';

export interface TestCase {
  name: string;
  description: string;
  data: FlatJsonObject[] | DashboardData;
  expectedComponentType: 'Table' | 'Card' | 'KeyValueList' | 'Dashboard';
  expectedFeatures?: string[]; // What we expect to see in the schema
  category: 'single-component' | 'dashboard' | 'edge-case';
}

export const TEST_CASES: TestCase[] = [
  // Single Component Tests
  {
    name: 'simple-user-list',
    description: 'Basic user management data - should be Table',
    data: [
      { name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
      { name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive' },
      { name: 'Bob Wilson', email: 'bob@example.com', role: 'Manager', status: 'Active' }
    ],
    expectedComponentType: 'Table',
    expectedFeatures: ['name', 'email', 'role', 'status'],
    category: 'single-component'
  },

  {
    name: 'product-catalog',
    description: 'E-commerce products - should be Card with title',
    data: [
      { name: 'iPhone 15 Pro', price: 999, category: 'Electronics', brand: 'Apple', inStock: true },
      { name: 'MacBook Air', price: 1199, category: 'Computers', brand: 'Apple', inStock: false },
      { name: 'AirPods Pro', price: 249, category: 'Audio', brand: 'Apple', inStock: true }
    ],
    expectedComponentType: 'Card',
    expectedFeatures: ['title-field'], // Focus on structural requirement
    category: 'single-component'
  },

  {
    name: 'app-settings',
    description: 'Configuration settings - should be KeyValueList',
    data: [
      { setting: 'Dark Mode', value: 'enabled', type: 'boolean', description: 'Enable dark theme' },
      { setting: 'Auto Save', value: 'disabled', type: 'boolean', description: 'Automatically save changes' },
      { setting: 'Language', value: 'English', type: 'string', description: 'Interface language' }
    ],
    expectedComponentType: 'KeyValueList',
    expectedFeatures: [], // Let LLM choose fields, focus on component type
    category: 'single-component'
  },

  // Dashboard Tests
  {
    name: 'admin-dashboard',
    description: 'Multi-category admin data - should be Dashboard',
    data: {
      users: [
        { name: 'Alice', email: 'alice@example.com', role: 'Admin' },
        { name: 'Bob', email: 'bob@example.com', role: 'User' }
      ],
      products: [
        { name: 'Widget A', price: 99, category: 'Tools' },
        { name: 'Widget B', price: 149, category: 'Electronics' }
      ]
    },
    expectedComponentType: 'Dashboard',
    expectedFeatures: ['users', 'products', 'sections'],
    category: 'dashboard'
  },

  {
    name: 'analytics-dashboard',
    description: 'Mixed analytics data types',
    data: {
      metrics: [
        { metric: 'Page Views', value: '12,543', trend: 'up' },
        { metric: 'Bounce Rate', value: '23.4%', trend: 'down' },
        { metric: 'Conversion', value: '3.2%', trend: 'up' }
      ],
      events: [
        { timestamp: '2024-01-15T10:30:00Z', event: 'User Login', user: 'john@example.com' },
        { timestamp: '2024-01-15T10:31:00Z', event: 'Page View', page: '/dashboard' }
      ]
    },
    expectedComponentType: 'Dashboard',
    expectedFeatures: ['metrics', 'events'],
    category: 'dashboard'
  },

  // Edge Cases
  {
    name: 'single-item',
    description: 'Array with just one item',
    data: [
      { name: 'Only User', email: 'only@example.com', role: 'Admin' }
    ],
    expectedComponentType: 'Table',
    expectedFeatures: ['name', 'email', 'role'],
    category: 'edge-case'
  },

  {
    name: 'minimal-fields',
    description: 'Objects with very few fields',
    data: [
      { id: 1, name: 'Item 1' },
      { id: 2, name: 'Item 2' },
      { id: 3, name: 'Item 3' }
    ],
    expectedComponentType: 'Table',
    expectedFeatures: ['id', 'name'],
    category: 'edge-case'
  },

  {
    name: 'rich-content',
    description: 'Content-heavy data - should prefer Cards',
    data: [
      { 
        title: 'Getting Started Guide', 
        author: 'John Doe', 
        summary: 'A comprehensive guide to getting started with our platform', 
        category: 'Documentation',
        publishedAt: '2024-01-15',
        readTime: '5 min'
      },
      { 
        title: 'Advanced Features', 
        author: 'Jane Smith', 
        summary: 'Deep dive into advanced functionality and best practices', 
        category: 'Tutorial',
        publishedAt: '2024-01-10',
        readTime: '12 min'
      }
    ],
    expectedComponentType: 'Card',
    expectedFeatures: ['title-field'], // Focus on structural requirement
    category: 'single-component'
  },

  {
    name: 'heterogeneous-dashboard',
    description: 'Dashboard with very different data types',
    data: {
      config: [
        { key: 'api_endpoint', value: 'https://api.example.com' },
        { key: 'timeout', value: '30s' }
      ],
      users: [
        { name: 'Admin', lastLogin: '2024-01-15', status: 'online' }
      ],
      articles: [
        { title: 'News Item', content: 'Lorem ipsum...', author: 'Editor' }
      ]
    },
    expectedComponentType: 'Dashboard',
    expectedFeatures: ['config', 'users', 'articles'],
    category: 'dashboard'
  },

  {
    name: 'empty-categories',
    description: 'Dashboard with some empty data arrays',
    data: {
      active_users: [
        { name: 'John', status: 'online' }
      ],
      pending_tasks: [],
      completed_orders: [
        { orderId: 'ORD-001', total: 99.99, customer: 'Jane Doe' }
      ]
    },
    expectedComponentType: 'Dashboard',
    expectedFeatures: ['active_users', 'completed_orders'],
    category: 'edge-case'
  }
];

export function getTestCasesByCategory(category: TestCase['category']): TestCase[] {
  return TEST_CASES.filter(tc => tc.category === category);
}

export function getTestCaseByName(name: string): TestCase | undefined {
  return TEST_CASES.find(tc => tc.name === name);
}