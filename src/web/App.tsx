import React, { useState, useEffect } from 'react'
import { generateUI, FlatJsonObject } from './generative-ui-web'
import { 
  generateUIViaAPI, 
  checkServerHealth 
} from './api-client'

// Mock function for demo (since we can't use API keys in browser)
const mockClaudeFunction = async (prompt: string): Promise<string> => {
  console.log('=== LLM PROMPT ===')
  console.log(prompt)
  
  // Parse the data from the prompt to make smart decisions
  const dataMatch = prompt.match(/Data:\n([\s\S]*?)\n\nAvailable Components:/);
  if (!dataMatch) {
    throw new Error('Could not parse data from prompt');
  }
  
  const data = JSON.parse(dataMatch[1]);
  
  // Smart decision making based on data structure
  if (typeof data === 'object' && !Array.isArray(data)) {
    // Dashboard case - object with array values
    const sections = Object.keys(data).map(key => {
      const items = data[key];
      const sampleItem = items[0] || {};
      const fields = Object.keys(sampleItem);
      
      // Choose component type based on data characteristics
      if (fields.includes('price') || fields.includes('category')) {
        return `    <section title="${key.charAt(0).toUpperCase() + key.slice(1)}" data-key="${key}">
      <Card data-uuid="${key}-card-${Date.now()}" title-field="name">
        <fields>
          ${fields.slice(0, 4).map(f => `<field>${f}</field>`).join('\n          ')}
        </fields>
      </Card>
    </section>`;
      } else if (fields.includes('setting') || fields.includes('value')) {
        return `    <section title="${key.charAt(0).toUpperCase() + key.slice(1)}" data-key="${key}">
      <KeyValueList data-uuid="${key}-list-${Date.now()}">
        <pairs>
          ${fields.map(f => `<pair key="${f.charAt(0).toUpperCase() + f.slice(1)}" value-field="${f}"/>`).join('\n          ')}
        </pairs>
      </KeyValueList>
    </section>`;
      } else {
        return `    <section title="${key.charAt(0).toUpperCase() + key.slice(1)}" data-key="${key}">
      <Table data-uuid="${key}-table-${Date.now()}">
        <columns>
          ${fields.slice(0, 4).map(f => `<column>${f}</column>`).join('\n          ')}
        </columns>
      </Table>
    </section>`;
      }
    }).join('\n');
    
    return `<Dashboard data-uuid="dashboard-${Date.now()}" title="Smart Dashboard">
  <sections>
${sections}
  </sections>
</Dashboard>`;
  } else {
    // Single component case - array of objects
    const sampleItem = data[0] || {};
    const fields = Object.keys(sampleItem);
    
    if (fields.includes('price') || fields.includes('category')) {
      return `<Card data-uuid="card-${Date.now()}" title-field="name">
  <fields>
    ${fields.slice(0, 4).map(f => `<field>${f}</field>`).join('\n    ')}
  </fields>
</Card>`;
    } else if (fields.includes('setting') || fields.includes('value')) {
      return `<KeyValueList data-uuid="list-${Date.now()}">
  <pairs>
    ${fields.map(f => `<pair key="${f.charAt(0).toUpperCase() + f.slice(1)}" value-field="${f}"/>`).join('\n    ')}
  </pairs>
</KeyValueList>`;
    } else {
      return `<Table data-uuid="table-${Date.now()}">
  <columns>
    ${fields.slice(0, 4).map(f => `<column>${f}</column>`).join('\n    ')}
  </columns>
</Table>`;
    }
  }
}

const sampleDataSets = {
  users: [
    { name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
    { name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive' }
  ],
  products: [
    { name: 'iPhone 15', price: 999, category: 'Electronics', inStock: true },
    { name: 'MacBook Pro', price: 2499, category: 'Electronics', inStock: false },
    { name: 'iPad Air', price: 599, category: 'Electronics', inStock: true }
  ],
  settings: [
    { setting: 'Dark Mode', value: 'enabled', type: 'boolean' },
    { setting: 'Language', value: 'English', type: 'string' },
    { setting: 'Max Upload Size', value: '10MB', type: 'string' }
  ]
}

const tabsData: Record<string, FlatJsonObject[]> = {
  users: [
    { name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active' },
    { name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive' },
    { name: 'Alice Brown', email: 'alice@example.com', role: 'Manager', status: 'Active' }
  ],
  products: [
    { name: 'iPhone 15', price: 999, category: 'Electronics', inStock: true },
    { name: 'MacBook Pro', price: 2499, category: 'Electronics', inStock: false },
    { name: 'iPad Air', price: 599, category: 'Electronics', inStock: true },
    { name: 'AirPods Pro', price: 249, category: 'Electronics', inStock: true },
    { name: 'Magic Mouse', price: 99, category: 'Accessories', inStock: true }
  ]
}

function App() {
  const [components, setComponents] = useState<Record<string, React.ReactElement>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverConnected, setServerConnected] = useState<boolean>(false)
  const [useAPI, setUseAPI] = useState<boolean>(false)

  // Check server connection on mount
  useEffect(() => {
    checkServerHealth().then(setServerConnected)
  }, [])

  const generateComponent = async (datasetName: string, data: FlatJsonObject[]) => {
    setLoading(prev => ({ ...prev, [datasetName]: true }))
    setErrors(prev => ({ ...prev, [datasetName]: '' }))
    
    try {
      if (useAPI && serverConnected) {
        // Use real Claude API via server
        const result = await generateUIViaAPI(data)
        if (result.success && result.schema) {
          // Import renderComponent dynamically to use it client-side
          const { renderComponent } = await import('../engine/renderer')
          const actualComponent = renderComponent({
            schema: result.schema,
            data: result.data
          })
          
          setComponents(prev => ({ 
            ...prev, 
            [datasetName]: <div>
              <div style={{ marginBottom: '10px', padding: '10px', background: '#f0f9ff', border: '1px solid #0ea5e9', borderRadius: '8px', fontSize: '12px' }}>
                ✅ Generated {result.schema.type} via Claude API | {result.message}
              </div>
              {actualComponent}
            </div>
          }))
        } else {
          throw new Error(result.error || 'API call failed')
        }
      } else {
        // Use mock function for demo
        const component = await generateUI(data, { llmFunction: mockClaudeFunction })
        setComponents(prev => ({ ...prev, [datasetName]: component }))
      }
    } catch (error) {
      setErrors(prev => ({ 
        ...prev, 
        [datasetName]: error instanceof Error ? error.message : 'Unknown error' 
      }))
    } finally {
      setLoading(prev => ({ ...prev, [datasetName]: false }))
    }
  }

  const generateDashboardComponent = async () => {
    const dashboardKey = 'dashboard'
    setLoading(prev => ({ ...prev, [dashboardKey]: true }))
    setErrors(prev => ({ ...prev, [dashboardKey]: '' }))
    
    try {
      if (useAPI && serverConnected) {
        // Use real Claude API via server
        const result = await generateUIViaAPI(tabsData)
        if (result.success && result.schema) {
          // Import renderComponent dynamically to use it client-side
          const { renderComponent } = await import('../engine/renderer')
          const actualComponent = renderComponent({
            schema: result.schema,
            data: result.data
          })
          
          setComponents(prev => ({ 
            ...prev, 
            [dashboardKey]: <div>
              <div style={{ marginBottom: '10px', padding: '10px', background: '#f0f9ff', border: '1px solid #0ea5e9', borderRadius: '8px', fontSize: '12px' }}>
                ✅ Generated {result.schema.type} via Claude API | {result.message}
              </div>
              {actualComponent}
            </div>
          }))
        } else {
          throw new Error(result.error || 'API call failed')
        }
      } else {
        // Use mock function for demo
        const component = await generateUI(tabsData, { llmFunction: mockClaudeFunction })
        setComponents(prev => ({ ...prev, [dashboardKey]: component }))
      }
    } catch (error) {
      setErrors(prev => ({ 
        ...prev, 
        [dashboardKey]: error instanceof Error ? error.message : 'Unknown error' 
      }))
    } finally {
      setLoading(prev => ({ ...prev, [dashboardKey]: false }))
    }
  }

  return (
    <div className="container">
      <h1>🎨 Generative UI Demo</h1>
      <p>Generate UI components from JSON data using LLM analysis</p>
      
      {/* Server Connection Status */}
      <div style={{ 
        padding: '12px', 
        marginBottom: '20px', 
        borderRadius: '6px', 
        background: serverConnected ? '#dcfce7' : '#fef2f2',
        border: `1px solid ${serverConnected ? '#16a34a' : '#dc2626'}`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            {serverConnected ? '🟢' : '🔴'} 
            Server Status: {serverConnected ? 'Connected' : 'Disconnected'}
            {serverConnected && ' (Real Claude API Available)'}
          </span>
          
          {serverConnected && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input 
                type="checkbox" 
                checked={useAPI}
                onChange={(e) => setUseAPI(e.target.checked)}
              />
              Use Real Claude API
            </label>
          )}
        </div>
        
        {!serverConnected && (
          <p style={{ margin: '8px 0 0 0', fontSize: '14px', color: '#6b7280' }}>
            Run <code>npm run server</code> in another terminal to enable real Claude API calls
          </p>
        )}
      </div>
      
      {/* Dashboard Section */}
      <div className="section">
        <h2>🗄️ Multi-Category Dashboard</h2>
        
        <details>
          <summary>View Dashboard Data (Users + Products)</summary>
          <pre style={{ textAlign: 'left', background: '#f3f4f6', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
            {JSON.stringify(tabsData, null, 2)}
          </pre>
        </details>
        
        <button 
          className="generate-button"
          onClick={() => generateDashboardComponent()}
          disabled={loading['dashboard']}
        >
          {loading['dashboard'] ? 'Generating Dashboard...' : 'Generate Multi-Section Dashboard'}
        </button>
        
        {loading['dashboard'] && <div className="loading">Analyzing multi-category data and generating dashboard sections...</div>}
        
        {errors['dashboard'] && (
          <div className="error">
            <strong>Error:</strong> {errors['dashboard']}
          </div>
        )}
        
        {components['dashboard'] && (
          <div style={{ marginTop: '20px', textAlign: 'left' }}>
            <h3>Generated Dashboard:</h3>
            <div style={{ border: '2px solid #e5e7eb', borderRadius: '8px', padding: '20px', background: 'white' }}>
              {components['dashboard']}
            </div>
          </div>
        )}
      </div>
      
      {/* Individual Component Sections */}
      <h2 style={{ marginTop: '40px', textAlign: 'center', color: '#6b7280' }}>Individual Components</h2>
      
      {Object.entries(sampleDataSets).map(([name, data]) => (
        <div key={name} className="section">
          <h2>{name.charAt(0).toUpperCase() + name.slice(1)} Data</h2>
          
          <details>
            <summary>View JSON Data ({data.length} items)</summary>
            <pre style={{ textAlign: 'left', background: '#f3f4f6', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
              {JSON.stringify(data, null, 2)}
            </pre>
          </details>
          
          <button 
            className="generate-button"
            onClick={() => generateComponent(name, data)}
            disabled={loading[name]}
          >
            {loading[name] ? 'Generating...' : 'Generate UI Component'}
          </button>
          
          {loading[name] && <div className="loading">Analyzing data and generating component...</div>}
          
          {errors[name] && (
            <div className="error">
              <strong>Error:</strong> {errors[name]}
            </div>
          )}
          
          {components[name] && (
            <div style={{ marginTop: '20px', textAlign: 'left' }}>
              <h3>Generated Component:</h3>
              <div style={{ border: '2px solid #e5e7eb', borderRadius: '8px', padding: '20px', background: 'white' }}>
                {components[name]}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default App