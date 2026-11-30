import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { fetchArchitectureHtml } from '../redux/actions/architectureActions';
import printArchitecture from '../utils/architecturePdf';

/**
 * "Download PDF" for the architecture page: fetches the diagram's HTML and
 * opens the browser's print dialog on it, where "Save as PDF" saves the file.
 * A failed fetch is already toasted by the axios layer; leaving the page
 * aborts the request and removes the print frame (§6).
 */
export const useArchitecturePdf = (baseUrl) => {
  const dispatch = useDispatch();
  const [preparing, setPreparing] = useState(false);
  const requestRef = useRef(null);
  const removeFrameRef = useRef(null);

  useEffect(() => () => {
    requestRef.current?.abort();
    removeFrameRef.current?.();
  }, []);

  const download = useCallback(async () => {
    if (requestRef.current) return;
    setPreparing(true);
    removeFrameRef.current?.();

    const request = dispatch(fetchArchitectureHtml());
    requestRef.current = request;
    const action = await request;
    requestRef.current = null;
    setPreparing(false);

    if (fetchArchitectureHtml.fulfilled.match(action)) {
      removeFrameRef.current = printArchitecture(action.payload, { baseUrl, title: document.title });
    }
  }, [dispatch, baseUrl]);

  return { download, preparing };
};

export default useArchitecturePdf;
