import axios from 'axios';

// Change this to your backend URL
const API_BASE_URL = 'http://localhost:3000/api'; // iOS Simulator

class ApiService {
  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Categories
  async getCategories() {
    try {
      const response = await this.client.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }

  // Articles
  async getArticles(category = 'all', limit = 20, offset = 0) {
    try {
      const response = await this.client.get('/articles', {
        params: { category, limit, offset },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching articles:', error);
      throw error;
    }
  }

  async getArticleById(id) {
    try {
      const response = await this.client.get(`/articles/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching article:', error);
      throw error;
    }
  }

  async refreshNews(category = null) {
    try {
      const response = await this.client.post('/articles/refresh', null, {
        params: { category },
      });
      return response.data;
    } catch (error) {
      console.error('Error refreshing news:', error);
      throw error;
    }
  }

  // Bookmarks
  async getBookmarks() {
    try {
      const response = await this.client.get('/bookmarks');
      return response.data;
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      throw error;
    }
  }

  async addBookmark(articleId) {
    try {
      const response = await this.client.post(`/bookmarks/${articleId}`);
      return response.data;
    } catch (error) {
      console.error('Error adding bookmark:', error);
      throw error;
    }
  }

  async removeBookmark(articleId) {
    try {
      const response = await this.client.delete(`/bookmarks/${articleId}`);
      return response.data;
    } catch (error) {
      console.error('Error removing bookmark:', error);
      throw error;
    }
  }
}

export default new ApiService();
