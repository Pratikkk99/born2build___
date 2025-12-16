const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthToken = () => {
  return localStorage.getItem('token');
};

const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export const api = {
  // Auth
  async login(email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        // Try to parse error response
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { success: false, error: `Server error: ${response.status} ${response.statusText}` };
        }

        // Check if server is not reachable
        if (response.status === 0 || response.status >= 500) {
          errorData.error = 'Cannot connect to server. Please make sure the backend server is running on port 5000.';
        }

        return errorData;
      }

      const data = await response.json();
      if (data.success && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    } catch (error: any) {
      // Network error or CORS issue
      console.error('Login network error:', error);
      return {
        success: false,
        error: error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')
          ? 'Cannot connect to server. Please make sure the backend server is running on http://localhost:5000'
          : `Network error: ${error.message || 'Unknown network error. Please check your connection.'}`
      };
    }
  },

  async signup(data: any) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          errorData = { success: false, error: `Server error: ${response.status} ${response.statusText}` };
        }
        return errorData;
      }

      const responseData = await response.json();
      if (responseData.success && responseData.token) {
        localStorage.setItem('token', responseData.token);
        localStorage.setItem('user', JSON.stringify(responseData.user));
      }
      return responseData;
    } catch (error: any) {
      console.error('Signup network error:', error);
      return {
        success: false,
        error: `Network error: ${error.message || 'Unknown error'}`
      };
    }
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Admin
  async createMember(memberData: any) {
    const response = await fetch(`${API_BASE_URL}/admin/members`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(memberData),
    });
    return await response.json();
  },

  async createTrainer(trainerData: any) {
    const response = await fetch(`${API_BASE_URL}/admin/trainers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(trainerData),
    });
    return await response.json();
  },

  async createDietExpert(expertData: any) {
    const response = await fetch(`${API_BASE_URL}/admin/diet-experts`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(expertData),
    });
    return await response.json();
  },

  async getUsers(role?: string) {
    const url = role ? `${API_BASE_URL}/admin/users?role=${role}` : `${API_BASE_URL}/admin/users`;
    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  // Member
  async getMemberProfile() {
    const response = await fetch(`${API_BASE_URL}/member/profile`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getMemberStats() {
    const response = await fetch(`${API_BASE_URL}/member/stats`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async completeOnboarding(onboardingData: any) {
    const response = await fetch(`${API_BASE_URL}/member/onboarding`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(onboardingData),
    });
    return await response.json();
  },

  async submitDietLog(logData: any) {
    const response = await fetch(`${API_BASE_URL}/member/diet-log`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(logData),
    });
    return await response.json();
  },

  async getDietLogs(limit = 30) {
    const response = await fetch(`${API_BASE_URL}/member/diet-logs?limit=${limit}`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async submitWorkoutLog(logData: any) {
    const response = await fetch(`${API_BASE_URL}/member/workout-log`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(logData),
    });
    return await response.json();
  },

  async getWorkoutLogs(limit = 30) {
    const response = await fetch(`${API_BASE_URL}/member/workout-logs?limit=${limit}`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getProgress() {
    const response = await fetch(`${API_BASE_URL}/member/progress`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  // Trainer
  async getTrainerMembers() {
    const response = await fetch(`${API_BASE_URL}/trainer/members`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getTrainerDashboard() {
    const response = await fetch(`${API_BASE_URL}/trainer/dashboard`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getMemberWorkoutLogs(memberId: string) {
    const response = await fetch(`${API_BASE_URL}/trainer/members/${memberId}/workout-logs`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async submitTrainerReview(reviewData: any) {
    const response = await fetch(`${API_BASE_URL}/trainer/review`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reviewData),
    });
    return await response.json();
  },

  // Diet Expert
  async getDietDashboard() {
    const response = await fetch(`${API_BASE_URL}/diet/dashboard`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getPendingDietLogs() {
    const response = await fetch(`${API_BASE_URL}/diet/pending`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getMemberDietLogs(memberId: string) {
    const response = await fetch(`${API_BASE_URL}/diet/members/${memberId}/diet-logs`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async submitDietReview(reviewData: any) {
    const response = await fetch(`${API_BASE_URL}/diet/review`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(reviewData),
    });
    return await response.json();
  },

  // Fitness Expert
  async getFitnessDashboardData() {
    const response = await fetch(`${API_BASE_URL}/fitness/dashboard-data`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async submitCheckIn(data: any) {
    const response = await fetch(`${API_BASE_URL}/member/check-in`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async sendGroupLink(data: { userIds: number[], link: string }) {
    const response = await fetch(`${API_BASE_URL}/fitness/send-group-link`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async getDietMembers() {
    const response = await fetch(`${API_BASE_URL}/diet/members`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getMemberTeam() {
    const response = await fetch(`${API_BASE_URL}/member/team`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async getTrainerProfile() {
    const response = await fetch(`${API_BASE_URL}/trainer/profile`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async updateTrainerProfile(data: any) {
    const response = await fetch(`${API_BASE_URL}/trainer/profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async getDietProfile() {
    const response = await fetch(`${API_BASE_URL}/diet/profile`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async updateDietProfile(data: any) {
    const response = await fetch(`${API_BASE_URL}/diet/profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async getAssignments() {
    const response = await fetch(`${API_BASE_URL}/fitness/assignments`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async assignStaff(data: { memberId: number, trainerId?: number, dieticianId?: number }) {
    const response = await fetch(`${API_BASE_URL}/fitness/assign`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async getExpertProfile() {
    const response = await fetch(`${API_BASE_URL}/fitness/profile`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async updateExpertProfile(data: { bio: string, specialties: string, experience: number }) {
    const response = await fetch(`${API_BASE_URL}/fitness/profile`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  // Weekly Plans & Tools
  async getWeeklyPlan(type: 'diet' | 'workout') {
    const response = await fetch(`${API_BASE_URL}/member/weekly-plan?type=${type}`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async assignDietPlan(data: any) {
    const response = await fetch(`${API_BASE_URL}/diet/assign-plan`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async assignWorkoutPlan(data: any) {
    const response = await fetch(`${API_BASE_URL}/fitness/assign-plan`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async assignTrainerPlan(data: any) {
    const response = await fetch(`${API_BASE_URL}/trainer/assign-plan`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return await response.json();
  },

  async getCheckIns(limit = 30) {
    const response = await fetch(`${API_BASE_URL}/member/check-ins?limit=${limit}`, {
      headers: getAuthHeaders(),
      body: JSON.stringify(limit) // Actually body not needed for GET but keeping fetch structure
    });
    // Fix: Remove body for GET
    const responseFixed = await fetch(`${API_BASE_URL}/member/check-ins?limit=${limit}`, {
      headers: getAuthHeaders(),
    });
    return await responseFixed.json();
  },

  async getNotifications() {
    const response = await fetch(`${API_BASE_URL}/notifications`, {
      headers: getAuthHeaders(),
    });
    return await response.json();
  },

  async markNotificationRead(id: number) {
    const response = await fetch(`${API_BASE_URL}/notifications/mark-read/${id}`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return await response.json();
  }
};

