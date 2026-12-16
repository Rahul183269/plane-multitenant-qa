
import {
  APIRequestContext,
  APIResponse,
  request,
} from '@playwright/test';

export class PlaneApiClient {
  private context!: APIRequestContext;

  async initialize(apiKey?: string): Promise<void> {
    const cleanApiKey = apiKey?.trim();

    if (apiKey && !cleanApiKey) {
      throw new Error('Plane API key is empty.');
    }

    if (cleanApiKey && /[\u0000-\u001F\u007F]/.test(cleanApiKey)) {
      throw new Error('Plane API key contains invalid control characters.');
    }

    this.context = await request.newContext({
      baseURL: process.env.PLANE_API_BASE_URL?.trim() || 'https://api.plane.so',
      extraHTTPHeaders: {
        Accept: 'application/json',
        ...(cleanApiKey ? { 'X-Api-Key': cleanApiKey } : {}),
      },
    });
  }

  async getCurrentUser(): Promise<APIResponse> {
    return this.context.get('/api/v2/users/me/');
  }

  async getProject(
    workspaceSlug: string,
    projectId: string
  ): Promise<APIResponse> {
    return this.context.get(
      `/api/v2/workspaces/${workspaceSlug}/projects/${projectId}/`
    );
  }

  async listWorkItems(
    workspaceSlug: string,
    projectId: string
  ): Promise<APIResponse> {
    return this.context.get(
      `/api/v2/workspaces/${workspaceSlug}/projects/${projectId}/work-items/`
    );
  }

  async createWorkItem(
    workspaceSlug: string,
    projectId: string,
    name: string,
    priority = 'medium'
  ): Promise<APIResponse> {
    return this.context.post(
      `/api/v2/workspaces/${workspaceSlug}/projects/${projectId}/work-items/`,
      {
        data: {
          name,
          priority,
        },
      }
    );
  }

  async getWorkItem(
    workspaceSlug: string,
    projectId: string,
    workItemId: string
  ): Promise<APIResponse> {
    return this.context.get(
      `/api/v2/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/`
    );
  }

  async updateWorkItem(
    workspaceSlug: string,
    projectId: string,
    workItemId: string,
    data: Record<string, unknown>
  ): Promise<APIResponse> {
    return this.context.patch(
      `/api/v2/workspaces/${workspaceSlug}/projects/${projectId}/work-items/${workItemId}/`,
      { data }
    );
  }

  async dispose(): Promise<void> {
    await this.context?.dispose();
  }
}
