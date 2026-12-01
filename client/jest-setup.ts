import '@testing-library/jest-dom';
import 'jest-extended/all'; // Needed for tests to recognize jest functions
import React from 'react';
import { useParams } from 'react-router-dom';
global.React = React

// Browser-only mocks. Network tests run with `@jest-environment node`, where there is no window.
if (typeof window !== 'undefined') {
  require('./src/util/matchMedia.mock');
  const noop = () => { };
  Object.defineProperty(window, 'scrollTo', { value: noop, writable: true });

  // App persists guest favorites to localStorage; don't let them leak between tests
  afterEach(() => localStorage.clear());
}

// Mock useParams() behavior
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'), // Preserve the actual behavior of other functions
  useParams: jest.fn(),
}));

useParams.mockReturnValue({ fighter: 'bayonetta', currentDataType: 'moves' });
