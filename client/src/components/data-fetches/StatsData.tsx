import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Row } from 'react-bootstrap';
import { Col } from 'react-bootstrap';
import { Card } from 'react-bootstrap';
import Loading from '../Loading';
import FetchDataFail from './FetchDataFail';
import fetchDetailsData from '../../lib/fetch-details-data';
import showHideData from '../../util/show-hide-data';
import './DataFetch.css';
import { RouteParams } from '../../util/types';

interface StatProps {
  name: string,
  statId: number,
  statValue: string
}

export default function StatsData(): React.JSX.Element {
  const [stats, setStats] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchFailed, setFetchFailed] = useState(false);
  const { fighter } = useParams<keyof RouteParams>() as RouteParams;

  async function fetchData() {
    setIsLoading(true);
    const { status, data } = await fetchDetailsData('stats', fighter);
    setIsLoading(false);
    if (status !== 200) return setFetchFailed(true);
    setStats(data);
  }

  useEffect(() => {
    fetchData();
  }, [fighter]);

  function checkNull(data:any) {
    return data
      ? data
      : '--';
  }

  if (isLoading) {
    return (
      <Loading />
    );
  }
  if (fetchFailed) {
    return (
      <FetchDataFail data={'Stats'} />
    );
  } else {
    const renderStats = (stat: StatProps) => {
      return (
        <React.Fragment key={stat.statId}>
          <tr>
            <td>{stat.name}</td>
            <td>{checkNull(stat.statValue)}</td>
          </tr>
        </React.Fragment>
      );
    }
    const allStats = stats.map(renderStats);
    return (
      <table className='table table-striped table-bordered caption-top text-capitalize m-0' data-testid='stats-table'>
        <caption className='fw-bold text-sm-center text-dark'>Stats</caption>
        <thead className='text-center'>
          <tr>
            <th>Name</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          { allStats }
        </tbody>
      </table>
    )
  }
}
