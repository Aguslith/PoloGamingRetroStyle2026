import { NewsItem, EventItem } from '../types';

const API_URL = 'http://localhost:5000/api';

export const api = {
  news: {
    getAll: async (): Promise<NewsItem[]> => {
      try {
        const res = await fetch(`${API_URL}/news`);
        if (!res.ok) throw new Error('Failed to fetch news');
        return await res.json();
      } catch (error) {
        console.error(error);
        return [];
      }
    },
    create: async (news: Omit<NewsItem, 'id'>): Promise<NewsItem> => {
      const res = await fetch(`${API_URL}/news`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(news)
      });
      return res.json();
    },
    delete: async (id: string): Promise<void> => {
      await fetch(`${API_URL}/news/${id}`, { method: 'DELETE' });
    }
  },
  events: {
    getAll: async (): Promise<EventItem[]> => {
      try {
        const res = await fetch(`${API_URL}/events`);
        if (!res.ok) throw new Error('Failed to fetch events');
        return await res.json();
      } catch (error) {
        console.error(error);
        return [];
      }
    },
    create: async (event: Omit<EventItem, 'id'>): Promise<EventItem> => {
      const res = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });
      return res.json();
    },
    delete: async (id: string): Promise<void> => {
      await fetch(`${API_URL}/events/${id}`, { method: 'DELETE' });
    }
  }
};
