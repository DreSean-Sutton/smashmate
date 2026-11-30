import axios from 'axios';
import { FIGHTER_API_URL } from './fighter-api-url';

export default async function fetchDetailsData(dataType: string, currentFighter: string ) {
  const controller = new AbortController();
  const { status, data } = await axios.get(`${FIGHTER_API_URL}/api/get/fighters/data/${dataType}?fighter=${currentFighter}`, {
    signal: controller.signal,
    validateStatus: () => true
  });
  return { data, status };
}
