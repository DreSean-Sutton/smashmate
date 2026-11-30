import axios from 'axios';
import { FIGHTER_API_URL } from './fighter-api-url';

export default async function fetchAFighter(fighter: string) {
  try {
    const { status, data } = await axios.get(`${FIGHTER_API_URL}/api/get/fighters?fighter=${fighter}`);
    if(status !== 200) throw new Error(data.statusText)
    return data;
  } catch (e: any) {
    return { error: e.message }
  }
}
