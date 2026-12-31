import axios from 'axios';

const API_URL = '/api/tickets/';
const CATEGORY_API_URL = '/api/categories/';
const USERS_API_URL = '/api/users/';

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const getCategories = async () => {
  const response = await axios.get(CATEGORY_API_URL);
  return response.data;
};

const createTicket = async (ticketData, token) => {
  const response = await axios.post(API_URL, ticketData, authConfig(token));
  return response.data;
};

const getTickets = async (params = {}, token) => {
  const config = {
    ...authConfig(token),
    params,
  };
  const response = await axios.get(API_URL, config);
  return response.data;
};

const getTicketStats = async (token) => {
  const response = await axios.get(API_URL + 'stats', authConfig(token));
  return response.data;
};

const getAgents = async (token) => {
  const response = await axios.get(USERS_API_URL + 'agents', authConfig(token));
  return response.data;
};

const getTicket = async (ticketId, token) => {
  const response = await axios.get(API_URL + ticketId, authConfig(token));
  return response.data;
};

const updateTicket = async (ticketId, updateData, token) => {
  const response = await axios.put(API_URL + ticketId, updateData, authConfig(token));
  return response.data;
};

const deleteCategory = async (categoryId, token) => {
  const response = await axios.delete(CATEGORY_API_URL + categoryId, authConfig(token));
  return response.data;
};

const createCategory = async (categoryData, token) => {
  const response = await axios.post(CATEGORY_API_URL, categoryData, authConfig(token));
  return response.data;
};

const ticketService = {
  createTicket,
  getCategories,
  getTickets,
  getTicketStats,
  getAgents,
  getTicket,
  updateTicket,
  deleteCategory,
  createCategory,
};

export default ticketService;
