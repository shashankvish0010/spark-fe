export interface WhiteLabelSettings {
  id: string;
  logoUrl?: string;
  colorScheme: ColorScheme;
  isActive: boolean;
}

export interface ColorScheme {
  primary?: string;
  secondary?: string;
  accent?: string;
  background?: string;
  text?: string;
}

export interface UpdateWhiteLabelRequest {
  logoUrl?: string;
  colorScheme?: string;
  isActive?: boolean;
}

export interface WhiteLabelResponse {
  success: boolean;
  data: WhiteLabelSettings;
  message?: string;
}

export interface LogoUploadResponse {
  success: boolean;
  message: string;
  data: {
    logoUrl: string;
    fileName: string;
  };
}

export const whiteLabelCalls = {
  // Get white label settings
  getSettings: async (): Promise<WhiteLabelResponse> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/white-label/settings`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch white label settings');
    }

    return response.json();
  },

  // Update white label settings
  updateSettings: async (data: UpdateWhiteLabelRequest): Promise<WhiteLabelResponse> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/white-label/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('Failed to update white label settings');
    }

    return response.json();
  },

  // Upload logo
  uploadLogo: async (file: File): Promise<LogoUploadResponse> => {
    const formData = new FormData();
    formData.append('logo', file);

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/white-label/logo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: formData
    });

    if (!response.ok) {
      throw new Error('Failed to upload logo');
    }

    return response.json();
  },

  // Delete logo
  deleteLogo: async (): Promise<{ success: boolean; message: string }> => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/v1/white-label/logo`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to delete logo');
    }

    return response.json();
  }
}; 