import client from './client';

/**
 * Fetch report summary metrics.
 * @param {Object} params - { date_from, date_to }
 */
export const fetchReportSummary = async (params) => {
  const response = await client.get('/admin/reports/summary', { params });
  return response.data;
};

/**
 * Download report in Excel (CSV) format.
 * @param {Object} params - { date_from, date_to }
 */
export const downloadReportExcel = async (params) => {
  const response = await client.get('/admin/reports/export/excel', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Download report in PDF format.
 * @param {Object} params - { date_from, date_to }
 */
export const downloadReportPdf = async (params) => {
  const response = await client.get('/admin/reports/export/pdf', {
    params,
    responseType: 'blob',
  });
  return response.data;
};
