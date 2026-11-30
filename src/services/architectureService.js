import { getAPI } from './api';

const architectureService = {
  /**
   * Public — the diagram page itself, as HTML text. `responseType: 'text'`
   * keeps axios from trying to read it as JSON.
   */
  getArchitectureHtml: (signal) =>
    getAPI('/architecture', { signal, responseType: 'text', headers: { Accept: 'text/html' } }),
};

export default architectureService;
