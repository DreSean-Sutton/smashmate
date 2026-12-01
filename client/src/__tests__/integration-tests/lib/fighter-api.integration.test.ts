/**
 * @jest-environment node
 */
import nock from 'nock';
import axios from 'axios';
import { FIGHTER_API_URL } from '../../../lib/fighter-api-url';
import getFighters from '../../../lib/fetch-fighters';
import fetchAFighter from '../../../lib/fetch-a-fighter';
import fetchDetailsData from '../../../lib/fetch-details-data';
import fetchAllDetailsData from '../../../lib/fetch-all-details-data';
import { testFighters } from '../../../util/test-fixtures';

// nock only intercepts Node's http module
axios.defaults.adapter = 'http';

afterEach(() => nock.cleanAll());

describe('getFighters', () => {
  it('returns the fighter list on a 200 response', async () => {
    nock(FIGHTER_API_URL).get('/api/get/fighters').reply(200, testFighters);
    expect(await getFighters()).toEqual(testFighters);
  });

  it('returns an error object on a non-200 response', async () => {
    nock(FIGHTER_API_URL).get('/api/get/fighters').reply(404);
    expect(await getFighters()).toEqual({ error: 'An error has occurred' });
  });

  it('returns an error object when the request fails', async () => {
    nock(FIGHTER_API_URL).get('/api/get/fighters').replyWithError('connection refused');
    expect(await getFighters()).toEqual({ error: expect.any(String) });
  });
});

describe('fetchAFighter', () => {
  it('requests one fighter by name', async () => {
    nock(FIGHTER_API_URL)
      .get('/api/get/fighters')
      .query({ fighter: 'bayonetta' })
      .reply(200, testFighters[1]);
    expect(await fetchAFighter('bayonetta')).toEqual(testFighters[1]);
  });

  it('returns an error object when the fighter does not exist', async () => {
    nock(FIGHTER_API_URL)
      .get('/api/get/fighters')
      .query({ fighter: 'nobody' })
      .reply(404);
    expect(await fetchAFighter('nobody')).toEqual({ error: 'Request failed with status code 404' });
  });
});

describe('fetchDetailsData', () => {
  it.each(['moves', 'throws', 'movements', 'stats'])('requests %s data for a fighter', async (dataType) => {
    const rows = [{ fighter: 'inkling', type: dataType }];
    nock(FIGHTER_API_URL)
      .get(`/api/get/fighters/data/${dataType}`)
      .query({ fighter: 'inkling' })
      .reply(200, rows);
    expect(await fetchDetailsData(dataType, 'inkling')).toEqual({ status: 200, data: rows });
  });

  it('passes through the status and body of a failed request', async () => {
    nock(FIGHTER_API_URL)
      .get('/api/get/fighters/data/moves')
      .query({ fighter: 'nobody' })
      .reply(400, { error: "nobody doesn't exist" });
    expect(await fetchDetailsData('moves', 'nobody')).toEqual({
      status: 400,
      data: { error: "nobody doesn't exist" },
    });
  });
});

describe('fetchAllDetailsData', () => {
  it('requests every fighter data row', async () => {
    const rows = [{ fighter: 'inkling', type: 'move' }];
    nock(FIGHTER_API_URL).get('/api/get/fighters/data').reply(200, rows);
    expect(await fetchAllDetailsData()).toEqual({ status: 200, data: rows });
  });
});
