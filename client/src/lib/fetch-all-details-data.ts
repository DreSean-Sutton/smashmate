import axios from 'axios';
import { FIGHTER_API_URL } from './fighter-api-url';

export default async function fetchAllDetailsData() {
  const controller = new AbortController();
  const { status, data } = await axios.get(`${FIGHTER_API_URL}/api/get/fighters/data`, {
    signal: controller.signal,
    validateStatus: () => true
  });
  return { data, status };
}
