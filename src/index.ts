type StackType = 'frontend' | 'backend';
type LevelType = 'info' | 'warn' | 'error' | 'debug';
type PackageType = 
    | 'cache' | 'controller' | 'cron_job' | 'db' | 'domain' // Backend only
    | 'api' | 'component' | 'hook' | 'page' | 'state' | 'style' // Frontend only
    | 'auth' | 'config' | 'middleware' | 'utils' // Both
    | string;

/**
 * Reusable Logging Middleware Function
 * @param stack 'frontend' or 'backend'
 * @param level Log severity level
 * @param pkg The package/module originating the log
 * @param message The log message
 */
export async function Log(stack: StackType, level: LevelType, pkg: PackageType, message: string): Promise<void> {
    const payload = {
        stack,
        level,
        package: pkg,
        message
    };

    try {
        // Retrieve Test Server URL and Token from environment variable or window if in browser
        let url = '';
        let token = '';
        if (typeof process !== 'undefined' && process.env) {
            url = process.env.TEST_SERVER_URL || '';
            token = process.env.TEST_SERVER_TOKEN || '';
        } else if (typeof window !== 'undefined') {
            url = (window as any).TEST_SERVER_URL || '';
            token = (window as any).TEST_SERVER_TOKEN || '';
        }

        if (!url) {
            console.warn('Logging Middleware: TEST_SERVER_URL is not set. Log will only be printed to console.');
            console.log(JSON.stringify(payload, null, 2));
            return;
        }

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        // Use global fetch (available in modern browsers and Node 18+)
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            console.error('Failed to send log to Test Server:', response.statusText);
        }
    } catch (error) {
        console.error('Error sending log:', error);
    }
}
