import axios from 'axios';
import { FIGHTER_API_URL } from './fighter-api-url';

const controller = new AbortController();
const headers = {
  signal: controller.signal,
  validateStatus: () => true
}
export default async function getFighters() {
  try {
    const { status, data } = await axios.get(`${FIGHTER_API_URL}/api/get/fighters`, headers);
    if (status !== 200) throw new Error('An error has occurred');
    return data
  } catch (e: any) {
    return { error: e.message }
  }
}
