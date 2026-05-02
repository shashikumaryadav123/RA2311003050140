export interface Student {
  email: string;
  name: string;
  rollNo: string;
  contact: string;
  campus: string;
  domain: string;
  skills: string[];
  cgpa: number;
  applied: boolean;
}

const API_BASE_URL = 'http://20.207.122.201/evaluation-service';

export async function fetchNotifications(filters: { campus?: string; domain?: string; skills?: string } = {}): Promise<Student[]> {
  const url = new URL(`${API_BASE_URL}/notifications`);
  
  if (filters.campus) url.searchParams.append('campus', filters.campus);
  if (filters.domain) url.searchParams.append('domain', filters.domain);
  if (filters.skills) url.searchParams.append('skills', filters.skills);

  // Retrieve the token from localStorage (assuming user will paste it or we store it there)
  // For the sake of simplicity and as requested, we can read it from a global variable or env.
  // We'll instruct the user to define it in Vite's .env file, or just fall back to a placeholder.
  const token = import.meta.env.VITE_TEST_SERVER_TOKEN || (window as any).TEST_SERVER_TOKEN || '';

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to fetch notifications: ${response.status} ${errText}`);
  }

  return response.json();
}
