import { act } from '@testing-library/react-native';
import { AxiosError } from 'axios';
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import apiClient from '@/services/api-client';

export interface IFakeRequest {
  method: string;
  url: string;
  params?: Record<string, unknown>;
  body?: unknown;
}

export class FakeApiFailure extends Error {
  constructor(readonly status: number) {
    super(`The fake API answers ${status}`);
  }
}

const readRequest = (config: InternalAxiosRequestConfig): IFakeRequest => ({
  method: config.method ?? 'get',
  url: config.url ?? '',
  params: config.params,
  body: config.data ? JSON.parse(config.data) : undefined,
});

/** Replaces the network. Returns the requests, in the order they arrive. */
export const installFakeApi = (
  respond: (request: IFakeRequest) => unknown,
): IFakeRequest[] => {
  const requests: IFakeRequest[] = [];

  apiClient.defaults.adapter = async config => {
    const request = readRequest(config);
    requests.push(request);
    const response: AxiosResponse = {
      data: undefined,
      status: 200,
      statusText: '',
      headers: {},
      config,
    };

    try {
      return { ...response, data: { data: await respond(request) } };
    } catch (error) {
      if (!(error instanceof FakeApiFailure)) throw error;
      throw new AxiosError(error.message, undefined, config, null, {
        ...response,
        status: error.status,
      });
    }
  };

  return requests;
};

export const getWrites = (requests: IFakeRequest[]): IFakeRequest[] =>
  requests.filter(({ method }) => method !== 'get');

/** An answer that waits until the test lets it go. */
export const holdAnswer = () => {
  let release: () => void = () => undefined;
  const released = new Promise<void>(resolve => {
    release = resolve;
  });
  return {
    waitForRelease: () => released,
    release: () => act(async () => release()),
  };
};
