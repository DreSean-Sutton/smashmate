import { screen } from '@testing-library/react';
import { useParams } from 'react-router-dom';
import DataTables from '../../../../components/data-fetches/DataTables';
import fetchDetailsData from '../../../../lib/fetch-details-data';
import { renderWithProviders } from '../../../../util/test-utils';

jest.mock('../../../../lib/fetch-details-data', () => ({ __esModule: true, default: jest.fn() }));

const dataTypes: [string, string][] = [
  ['moves', 'Moves'],
  ['throws', 'Grabs/Throws'],
  ['movements', 'Dodges/Rolls'],
  ['stats', 'Stats'],
];

afterAll(() => {
  (useParams as jest.Mock).mockReturnValue({ fighter: 'bayonetta', currentDataType: 'moves' });
});

describe.each(dataTypes)('DataTables showing %s', (dataType, label) => {
  beforeEach(() => {
    (useParams as jest.Mock).mockReturnValue({ fighter: 'bayonetta', currentDataType: dataType });
  });

  it('requests the data and renders the table', async () => {
    (fetchDetailsData as jest.Mock).mockResolvedValue({ status: 200, data: [] });
    renderWithProviders(<DataTables />);

    expect(await screen.findByTestId(`${dataType}-table`)).toBeInTheDocument();
    expect(fetchDetailsData).toHaveBeenCalledWith(dataType, 'bayonetta');
  });

  it('shows a message when the data cannot be fetched', async () => {
    (fetchDetailsData as jest.Mock).mockResolvedValue({ status: 404, data: { error: 'not found' } });
    renderWithProviders(<DataTables />);

    expect(await screen.findByText(`${label} cannot be found.`)).toBeInTheDocument();
    expect(screen.queryByTestId(`${dataType}-table`)).not.toBeInTheDocument();
  });
});
