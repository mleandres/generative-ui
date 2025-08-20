import { FlatJsonObject } from '../types/schema';

export interface TestCase {
  name: string;
  description: string;
  data: FlatJsonObject[] | Record<string, FlatJsonObject[]>;
  expectedComponentType: 'Table' | 'Card' | 'List' | 'Grid' | 'Tabs';
  expectedFeatures?: string[]; // What we expect to see in the schema
  category: 'data-component' | 'layout-component' | 'edge-case';
}

export const TEST_CASES: TestCase[] = [
  // Data Component Tests
  {
    name: 'user-comparison',
    description: 'User data for comparison - should be Table',
    data: [
      { name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
      { name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Inactive' },
      { name: 'Bob Wilson', email: 'bob@example.com', role: 'Manager', status: 'Active' }
    ],
    expectedComponentType: 'Table',
    expectedFeatures: ['name', 'email', 'role', 'status'],
    category: 'data-component'
  },

  {
    name: 'article-cards',
    description: 'Content-rich articles - should be Card',
    data: [
      { title: 'Getting Started Guide', author: 'John Doe', summary: 'A comprehensive guide', category: 'Documentation', readTime: '5 min' },
      { title: 'Advanced Features', author: 'Jane Smith', summary: 'Deep dive into functionality', category: 'Tutorial', readTime: '12 min' }
    ],
    expectedComponentType: 'Card',
    expectedFeatures: ['title-field'],
    category: 'data-component'
  },

  {
    name: 'app-settings',
    description: 'Configuration settings - should be List with KeyValue components',
    data: [
      { setting: 'Dark Mode', value: 'enabled', type: 'boolean', description: 'Enable dark theme' },
      { setting: 'Auto Save', value: 'disabled', type: 'boolean', description: 'Automatically save changes' },
      { setting: 'Language', value: 'English', type: 'string', description: 'Interface language' }
    ],
    expectedComponentType: 'List',
    expectedFeatures: [],
    category: 'data-component'
  },

  {
    name: 'simple-tags',
    description: 'Simple tag enumeration - should be List',
    data: [
      { tag: 'React' },
      { tag: 'TypeScript' },
      { tag: 'JavaScript' },
      { tag: 'CSS' },
      { tag: 'HTML' }
    ],
    expectedComponentType: 'List',
    expectedFeatures: [],
    category: 'data-component'
  },

  // Layout Component Tests
  {
    name: 'product-grid',
    description: 'Products arranged in grid layout - should be Grid',
    data: [
      { name: 'iPhone 15 Pro', price: 999, category: 'Electronics', image: 'iphone.jpg' },
      { name: 'MacBook Air', price: 1199, category: 'Computers', image: 'macbook.jpg' },
      { name: 'AirPods Pro', price: 249, category: 'Audio', image: 'airpods.jpg' },
      { name: 'iPad Pro', price: 799, category: 'Tablets', image: 'ipad.jpg' }
    ],
    expectedComponentType: 'Grid',
    expectedFeatures: [],
    category: 'layout-component'
  },

  {
    name: 'profile-tabs',
    description: 'User profile with different sections - should be Tabs',
    data: {
      personal: [
        { field: 'Name', value: 'John Doe' },
        { field: 'Email', value: 'john@example.com' }
      ],
      activity: [
        { action: 'Login', timestamp: '2024-01-15 09:00' },
        { action: 'Updated profile', timestamp: '2024-01-14 15:30' }
      ],
      settings: [
        { setting: 'Notifications', value: 'enabled' },
        { setting: 'Theme', value: 'dark' }
      ]
    },
    expectedComponentType: 'Tabs',
    expectedFeatures: [],
    category: 'layout-component'
  },

  // Multi-category Tests (using Tabs)
  {
    name: 'admin-tabs',
    description: 'Multi-category admin data - should be Tabs',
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
    expectedComponentType: 'Tabs',
    expectedFeatures: ['users', 'products'],
    category: 'layout-component'
  },

  {
    name: 'analytics-tabs',
    description: 'Mixed analytics data types - should be Tabs',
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
    expectedComponentType: 'Tabs',
    expectedFeatures: ['metrics', 'events'],
    category: 'layout-component'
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
    category: 'data-component'
  },

  {
    name: 'heterogeneous-tabs',
    description: 'Tabs with very different data types',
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
    expectedComponentType: 'Tabs',
    expectedFeatures: ['config', 'users', 'articles'],
    category: 'layout-component'
  },

  {
    name: 'empty-categories',
    description: 'Tabs with some empty data arrays',
    data: {
      active_users: [
        { name: 'John', status: 'online' }
      ],
      pending_tasks: [],
      completed_orders: [
        { orderId: 'ORD-001', total: 99.99, customer: 'Jane Doe' }
      ]
    },
    expectedComponentType: 'Tabs',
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