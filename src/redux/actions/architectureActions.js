import createAppThunk from '../createAppThunk';
import architectureService from '../../services/architectureService';

/** The HTML is printed straight away, so no slice keeps it. */
export const fetchArchitectureHtml = createAppThunk('architecture/fetchHtml', (_arg, { signal }) =>
  architectureService.getArchitectureHtml(signal)
);
