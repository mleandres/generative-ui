import { FlatJsonObject, DashboardData } from './generative-ui-web';

const API_BASE_URL = 'http://localhost:3001/api';

export interface ApiUIResponse {
  success: boolean;
  ui?: {
    type: string;
    dataUuid: string;
    // For single components
    props?: string[];
    // For dashboards
    sections?: number;
    categories?: string[];
  };
  message?: string;
  error?: string;
}

export async function generateUIViaAPI(data: FlatJsonObject[] | DashboardData): Promise<ApiUIResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/generate-ui`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network error'
    };
  }
}

export async function checkServerHealth(): Promise<boolean> {
  try {
    const response = await fetch('http://localhost:3001/health');
    const data = await response.json();
    return data.status === 'ok';
  } catch {
    return false;
  }
}