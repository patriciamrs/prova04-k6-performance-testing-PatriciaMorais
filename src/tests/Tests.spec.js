import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Rate } from 'k6/metrics';

export const getProductsDuration = new Trend('get_products', true);
export const RateContentOK = new Rate('content_OK');

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.25'],
    get_products: ['p(90)<6800'],
    content_OK: ['rate>0.75']
  },

  stages: [
    { duration: '30s', target: 7 },
    { duration: '1m30s', target: 8 },
    { duration: '1m30s', target: 0 }
  ]
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  const baseUrl = 'https://dummyjson.com/products';
  const OK = 200;

  const res = http.get(baseUrl);

  getProductsDuration.add(res.timings.duration);
  RateContentOK.add(res.status === OK);

  check(res, {
    'GET Products - Status 200': r => r.status === OK,

    
  });
}
